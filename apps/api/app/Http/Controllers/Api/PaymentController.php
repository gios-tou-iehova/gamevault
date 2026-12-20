<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Mail\ReceiptUnderReviewMail;
use App\Models\CryptoWallet;
use App\Models\Order;
use App\Models\Payment;
use App\Services\GiftCardDetector;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\Process\Process;

class PaymentController extends Controller
{
    private function treasuryBtcAddress(): string
    {
        $dbAddress = CryptoWallet::where('symbol', 'BTC')
            ->where('is_active', true)
            ->value('address');

        if ($dbAddress) {
            return (string) $dbAddress;
        }

        return (string) env(
            'GAMEVAULT_BTC_ADDRESS',
            'bc1qf0gm53ddy7sznc679gjxwqhdtav7crxxgl4dy0'
        );
    }

    private function fetchLiveCryptoUsdRates(): array
    {
        $rates = [
            'BTC' => $this->fetchLiveBtcUsdRate(),
            'ETH' => 3200.00,
            'USDT' => 1.00,
            'USDC' => 1.00,
            'BNB' => 650.00,
            'SOL' => 190.00,
        ];

        try {
            $resp = Http::timeout(6)->get(
                'https://api.coingecko.com/api/v3/simple/price?ids=ethereum,binancecoin,solana&vs_currencies=usd'
            );
            if ($resp->ok()) {
                if (isset($resp['ethereum']['usd']) && (float) $resp['ethereum']['usd'] > 0) {
                    $rates['ETH'] = (float) $resp['ethereum']['usd'];
                }
                if (isset($resp['binancecoin']['usd']) && (float) $resp['binancecoin']['usd'] > 0) {
                    $rates['BNB'] = (float) $resp['binancecoin']['usd'];
                }
                if (isset($resp['solana']['usd']) && (float) $resp['solana']['usd'] > 0) {
                    $rates['SOL'] = (float) $resp['solana']['usd'];
                }
            }
        } catch (\Throwable) {
            // Keep conservative fallback rates
        }

        return $rates;
    }

    // GET /api/payments/crypto-quote?amount=100.00
    public function cryptoQuote(Request $request): JsonResponse
    {
        $amountUsd = max(1.0, (float) $request->query('amount', 100));
        $wallets = CryptoWallet::where('is_active', true)
            ->orderBy('sort_order')
            ->get();
        $rates = $this->fetchLiveCryptoUsdRates();

        $formatted = $wallets->map(function (CryptoWallet $w) use ($amountUsd, $rates) {
            $rate = $rates[$w->symbol] ?? 1.0;
            $decimals = in_array($w->symbol, ['USDT', 'USDC'], true) ? 2 : ($w->symbol === 'BTC' ? 8 : 6);
            $cryptoAmount = number_format($amountUsd / $rate, $decimals, '.', '');

            return [
                'symbol' => $w->symbol,
                'name' => $w->name,
                'network' => $w->network,
                'address' => $w->address,
                'usd_rate' => $rate,
                'amount_usd' => round($amountUsd, 2),
                'amount_crypto' => $cryptoAmount,
                'required_sats' => $w->symbol === 'BTC' ? (int) round(($amountUsd / $rate) * 100_000_000) : null,
            ];
        })->values();

        return response()->json([
            'success' => true,
            'data' => [
                'amount_usd' => round($amountUsd, 2),
                'wallets' => $formatted,
            ],
        ]);
    }

    // POST /api/orders/{orderNumber}/payments/crypto
    // Multi-coin crypto settlement (BTC, ETH, USDT, USDC, BNB, SOL) using exact DB wallet addresses
    public function submitCryptoPayment(Request $request, string $orderNumber): JsonResponse
    {
        $symbol = strtoupper(trim((string) $request->input('coin_symbol', 'BTC')));

        if ($symbol === 'BTC') {
            return $this->submitBtcPayment($request, $orderNumber);
        }

        $wallet = CryptoWallet::where('symbol', $symbol)
            ->where('is_active', true)
            ->first();

        if (!$wallet) {
            return response()->json([
                'success' => false,
                'message' => "Unsupported crypto asset: {$symbol}.",
            ], 422);
        }

        $validated = $request->validate([
            'coin_symbol' => ['required', 'string', 'in:ETH,USDT,USDC,BNB,SOL'],
            'tx_hash' => ['required', 'string', 'min:32', 'max:128'],
            'sender_wallet_address' => ['required', 'string', 'min:24', 'max:128'],
            'wallet_provider' => ['required', 'string', 'max:120'],
            'proof' => ['nullable', 'file', 'mimes:jpg,jpeg,png,pdf', 'max:5120'],
        ]);

        $txHash = trim($validated['tx_hash']);
        $sender = trim($validated['sender_wallet_address']);

        if (in_array($symbol, ['ETH', 'USDT', 'USDC', 'BNB'], true)) {
            if (!preg_match('/^0x[a-fA-F0-9]{64}$/', $txHash)) {
                return response()->json([
                    'success' => false,
                    'message' => "Invalid {$symbol} transaction hash. EVM hashes must start with 0x followed by 64 hex characters.",
                ], 422);
            }
            if (!preg_match('/^0x[a-fA-F0-9]{40}$/', $sender)) {
                return response()->json([
                    'success' => false,
                    'message' => "Invalid {$symbol} sender wallet address. Must be a valid 0x EVM address.",
                ], 422);
            }
        } elseif ($symbol === 'SOL') {
            if (!preg_match('/^[1-9A-HJ-NP-Za-km-z]{64,100}$/', $txHash)) {
                return response()->json([
                    'success' => false,
                    'message' => 'Invalid Solana transaction signature (Base58, 64–100 characters).',
                ], 422);
            }
            if (!preg_match('/^[1-9A-HJ-NP-Za-km-z]{32,44}$/', $sender)) {
                return response()->json([
                    'success' => false,
                    'message' => 'Invalid Solana sender wallet address.',
                ], 422);
            }
        }

        $order = Order::where('user_id', $request->user()->id)
            ->where('order_number', $orderNumber)
            ->firstOrFail();

        if ($order->payment_status === 'paid') {
            return response()->json([
                'success' => false,
                'message' => 'This order is already paid.',
            ], 422);
        }

        if (Payment::where('btc_txid', $txHash)->where('order_id', '!=', $order->id)->exists()) {
            return response()->json([
                'success' => false,
                'message' => 'Security Alert: This transaction hash has already been submitted for another order.',
            ], 422);
        }

        $proofPath = $request->hasFile('proof')
            ? $request->file('proof')->store('payment-proofs', 'local')
            : null;

        $payment = Payment::create([
            'order_id' => $order->id,
            'payment_method' => 'crypto_' . strtolower($symbol),
            'status' => 'under_review',
            'amount' => $order->total,
            'currency' => $order->currency,
            'provider' => "{$wallet->name} ({$wallet->network}) via {$validated['wallet_provider']}",
            'provider_reference' => $txHash,
            'btc_txid' => $txHash,
            'btc_wallet_address' => $sender,
            'customer_reference' => "{$symbol} | {$validated['wallet_provider']} | {$txHash}",
            'proof_path' => $proofPath,
            'submitted_at' => now(),
            'verification_checks' => [
                'coin_symbol' => $symbol,
                'network' => $wallet->network,
                'treasury_wallet' => $wallet->address,
                'sender_wallet' => $sender,
                'tx_hash_format_valid' => true,
            ],
            'metadata' => [
                'coin_symbol' => $symbol,
                'network' => $wallet->network,
                'treasury_address' => $wallet->address,
                'proof_files' => $proofPath
                    ? [['label' => "{$symbol} Transaction Screenshot", 'type' => 'crypto', 'path' => $proofPath]]
                    : [],
            ],
        ]);

        return response()->json([
            'success' => true,
            'message' => "{$wallet->name} ({$symbol}) transaction submitted! Admin will verify receipt on {$wallet->network} and approve your order.",
            'data' => [
                'payment_id' => $payment->id,
                'status' => $payment->status,
                'coin_symbol' => $symbol,
                'treasury_address' => $wallet->address,
            ],
        ], 201);
    }

    private function fetchLiveBtcUsdRate(): float
    {
        try {
            $resp = Http::timeout(6)->get('https://mempool.space/api/v1/prices');
            if ($resp->ok() && isset($resp['USD']) && (float) $resp['USD'] > 0) {
                return (float) $resp['USD'];
            }
        } catch (\Throwable) {
            // Fall through to secondary provider
        }

        try {
            $resp = Http::timeout(6)->get(
                'https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd'
            );
            if ($resp->ok() && isset($resp['bitcoin']['usd'])) {
                return (float) $resp['bitcoin']['usd'];
            }
        } catch (\Throwable) {
            // Fallback conservative rate if offline
        }

        return 95000.00;
    }

    private function runDeepReceiptAudit(
        string $storageRelativePath,
        string $mode,
        float $expectedAmount,
        string $receiptNumber = '',
        string $txid = ''
    ): array {
        $fullPath = Storage::disk('local')->path($storageRelativePath);
        $scriptPath = base_path('scripts/verify_receipt.py');
        $pythonBin = env('PYTHON_BIN', 'python');

        $process = new Process([$pythonBin, $scriptPath]);
        $process->setTimeout(45);
        $process->setInput(json_encode([
            'file_path' => $fullPath,
            'mode' => $mode,
            'expected_amount' => $expectedAmount,
            'receipt_number' => $receiptNumber,
            'txid' => $txid,
        ]));
        $process->run();

        if (!$process->isSuccessful()) {
            Log::error('verify_receipt.py failed', ['stderr' => $process->getErrorOutput()]);
            return [
                'passed' => false,
                'rejection_reasons' => ['Automated receipt scanner could not verify the document. Please upload a clear JPG, PNG, or PDF receipt.'],
            ];
        }

        $decoded = json_decode($process->getOutput(), true);
        if (!is_array($decoded)) {
            return [
                'passed' => false,
                'rejection_reasons' => ['Invalid response from receipt scanner.'],
            ];
        }

        // Prevent exact duplicate receipt file replay across orders
        $sha = $decoded['file_sha256'] ?? null;
        if ($sha) {
            $duplicate = Payment::where('provider_reference', $sha)
                ->orWhereJsonContains('metadata->receipt_sha256', $sha)
                ->exists();
            if ($duplicate) {
                $decoded['passed'] = false;
                $decoded['rejection_reasons'][] = 'Security Alert: This exact receipt file has already been submitted on another order.';
            }
        }

        return $decoded;
    }

    private function sendWaitingApprovalEmail(Order $order, Payment $payment, array $audit): bool
    {
        try {
            $order->loadMissing('user');
            if ($order->user?->email) {
                Mail::to($order->user->email)->send(new ReceiptUnderReviewMail($order, $payment, $audit));
                return true;
            }
        } catch (\Throwable $e) {
            Log::error('ReceiptUnderReviewMail failed', ['error' => $e->getMessage()]);
        }
        return false;
    }

    // GET /api/payments/btc-quote?amount=100.00
    public function btcQuote(Request $request): JsonResponse
    {
        $amountUsd = max(1.0, (float) $request->query('amount', 100.00));
        $btcUsd = $this->fetchLiveBtcUsdRate();
        $btcAmount = $amountUsd / $btcUsd;
        $sats = (int) ceil($btcAmount * 100_000_000);

        return response()->json([
            'success' => true,
            'data' => [
                'treasury_address' => $this->treasuryBtcAddress(),
                'btc_usd_rate' => round($btcUsd, 2),
                'amount_usd' => round($amountUsd, 2),
                'amount_btc' => number_format($btcAmount, 8, '.', ''),
                'required_sats' => $sats,
                'network' => 'Bitcoin Mainnet (Any Wallet Supported)',
            ],
        ]);
    }

    // POST /api/orders/{orderNumber}/payments/btc
    // Strict on-chain Bitcoin verification via Mempool.space & Blockstream APIs.
    public function submitBtcPayment(
        Request $request,
        string $orderNumber
    ): JsonResponse {
        $validated = $request->validate([
            'btc_txid' => ['required', 'string', 'regex:/^[a-fA-F0-9]{64}$/'],
            'sender_wallet_address' => [
                'required',
                'string',
                'regex:/^(bc1[a-zA-HJ-NP-Z0-9]{25,87}|[13][a-km-zA-HJ-NP-Z1-9]{25,34})$/',
            ],
            'wallet_provider' => ['required', 'string', 'max:80'],
            'proof' => ['nullable', 'file', 'mimes:jpg,jpeg,png,pdf', 'max:5120'],
        ], [
            'btc_txid.regex' => 'Invalid Bitcoin TXID. Must be an exact 64-character hexadecimal transaction hash.',
            'sender_wallet_address.regex' => 'Invalid Bitcoin sender wallet address format (must start with bc1, 1, or 3).',
        ]);

        $txid = strtolower(trim($validated['btc_txid']));

        $order = Order::where('user_id', $request->user()->id)
            ->where('order_number', $orderNumber)
            ->firstOrFail();

        if ($order->payment_status === 'paid') {
            return response()->json([
                'success' => false,
                'message' => 'This order is already paid and confirmed.',
            ], 422);
        }

        // Reject TXID replay across any other order
        $replayed = Payment::where('btc_txid', $txid)
            ->where('order_id', '!=', $order->id)
            ->exists();

        if ($replayed) {
            return response()->json([
                'success' => false,
                'message' => 'Security Alert: This Bitcoin TXID has already been used on another order.',
            ], 422);
        }

        $treasuryAddress = $this->treasuryBtcAddress();
        $btcUsd = $this->fetchLiveBtcUsdRate();
        $expectedSats = (int) floor(((float) $order->total / $btcUsd) * 100_000_000 * 0.97); // 3% live-rate slippage tolerance

        // Query live Bitcoin blockchain (Mempool.space primary, Blockstream fallback)
        $txData = null;
        $explorerSource = null;

        try {
            $resp = Http::timeout(10)->get("https://mempool.space/api/tx/{$txid}");
            if ($resp->ok()) {
                $txData = $resp->json();
                $explorerSource = 'mempool.space';
            }
        } catch (\Throwable) {
        }

        if (!$txData) {
            try {
                $resp = Http::timeout(10)->get("https://blockstream.info/api/tx/{$txid}");
                if ($resp->ok()) {
                    $txData = $resp->json();
                    $explorerSource = 'blockstream.info';
                }
            } catch (\Throwable) {
            }
        }

        if (!$txData || !isset($txData['vout'])) {
            return response()->json([
                'success' => false,
                'message' => 'Strict BTC Verification Failed: Transaction ID was NOT found on the Bitcoin mainnet blockchain.',
                'checks' => [
                    'txid_format_valid' => true,
                    'blockchain_found' => false,
                ],
            ], 422);
        }

        $paidToTreasurySats = 0;
        foreach ($txData['vout'] as $vout) {
            $addr = $vout['scriptpubkey_address'] ?? '';
            if (strcasecmp($addr, $treasuryAddress) === 0) {
                $paidToTreasurySats += (int) ($vout['value'] ?? 0);
            }
        }

        if ($paidToTreasurySats <= 0) {
            return response()->json([
                'success' => false,
                'message' => "Strict BTC Verification Failed: Transaction does not send funds to the GameVault treasury address ({$treasuryAddress}).",
                'checks' => [
                    'txid_format_valid' => true,
                    'blockchain_found' => true,
                    'treasury_address_matched' => false,
                ],
            ], 422);
        }

        if ($paidToTreasurySats < $expectedSats) {
            return response()->json([
                'success' => false,
                'message' => "Strict BTC Verification Failed: Output to treasury ({$paidToTreasurySats} sats) is below the required amount ({$expectedSats} sats).",
                'checks' => [
                    'txid_format_valid' => true,
                    'blockchain_found' => true,
                    'treasury_address_matched' => true,
                    'amount_sufficient' => false,
                    'paid_sats' => $paidToTreasurySats,
                    'required_sats' => $expectedSats,
                ],
            ], 422);
        }

        $isConfirmed = (bool) ($txData['status']['confirmed'] ?? false);
        $confirmations = $isConfirmed ? 1 : 0;

        if ($isConfirmed && isset($txData['status']['block_height'])) {
            try {
                $tipResp = Http::timeout(6)->get('https://mempool.space/api/blocks/tip/height');
                if ($tipResp->ok()) {
                    $tipHeight = (int) $tipResp->body();
                    $confirmations = max(1, ($tipHeight - (int) $txData['status']['block_height']) + 1);
                }
            } catch (\Throwable) {
            }
        }

        $proofPath = $request->hasFile('proof')
            ? $request->file('proof')->store('payment-proofs', 'local')
            : null;

        $checks = [
            'txid_format_valid' => true,
            'blockchain_found' => true,
            'explorer_source' => $explorerSource,
            'treasury_address_matched' => true,
            'amount_sufficient' => true,
            'paid_sats' => $paidToTreasurySats,
            'required_sats' => $expectedSats,
            'confirmed' => $isConfirmed,
            'confirmations' => $confirmations,
            'wallet_provider' => $validated['wallet_provider'],
        ];

        $payment = Payment::updateOrCreate(
            ['order_id' => $order->id, 'btc_txid' => $txid],
            [
                'payment_method' => 'btc_onchain',
                'status' => $isConfirmed ? 'confirmed' : 'awaiting_confirmations',
                'amount' => $order->total,
                'currency' => $order->currency,
                'provider' => $validated['wallet_provider'],
                'provider_reference' => $txid,
                'btc_txid' => $txid,
                'btc_wallet_address' => $validated['sender_wallet_address'],
                'btc_amount_sats' => $paidToTreasurySats,
                'btc_confirmations' => $confirmations,
                'customer_reference' => $validated['wallet_provider'] . ' | ' . $txid,
                'proof_path' => $proofPath,
                'submitted_at' => now(),
                'confirmed_at' => $isConfirmed ? now() : null,
                'verification_checks' => $checks,
                'metadata' => $proofPath ? [
                    'proof_files' => [
                        ['label' => 'BTC Transaction Screenshot', 'type' => 'btc', 'path' => $proofPath],
                    ],
                ] : null,
            ]
        );

        if ($isConfirmed) {
            $order->update([
                'payment_status' => 'paid',
                'status' => 'processing',
            ]);
        }

        return response()->json([
            'success' => true,
            'detected' => true,
            'confirmed' => $isConfirmed,
            'message' => $isConfirmed
                ? "BTC Payment Verified & Confirmed ({$confirmations} confirmation(s))! Your order is now processing."
                : 'BTC Transaction detected in Mempool! Awaiting 1 blockchain confirmation to unlock delivery.',
            'data' => [
                'payment_id' => $payment->id,
                'status' => $payment->status,
                'confirmations' => $confirmations,
                'paid_sats' => $paidToTreasurySats,
                'checks' => $checks,
            ],
        ], 201);
    }

    // POST /api/payments/detect-gift-card
    // Live auto-detection of gift card brand (Apple/iTunes, Amazon, Steam, PSN, Xbox, Google Play, etc.)
    public function detectGiftCard(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'card_code' => ['required', 'string', 'max:64'],
        ]);

        return response()->json([
            'success' => true,
            'data' => GiftCardDetector::detect($validated['card_code']),
        ]);
    }

    // POST /api/orders/{orderNumber}/payments/gift-card
    // Unified strict Gift Card verification supporting Apple/iTunes, Amazon, Steam, PSN, Xbox, etc.
    public function submitGiftCardPayment(
        Request $request,
        string $orderNumber
    ): JsonResponse {
        $validated = $request->validate([
            'card_code' => ['required', 'string', 'min:10', 'max:40'],
            'card_denomination' => ['required', 'numeric', 'min:1'],
            'card_region' => ['required', 'string', 'in:US,UK,CA,EU,AU,GLOBAL'],
            'purchase_receipt_number' => ['required', 'string', 'min:4', 'max:80'],
            'expected_brand' => ['nullable', 'string', 'max:40'],
            'extra_cards' => ['nullable', 'string', 'max:4000'],
            'card_front_proof' => ['required', 'file', 'mimes:jpg,jpeg,png,pdf', 'max:5120'],
            'receipt_proof' => ['required', 'file', 'mimes:jpg,jpeg,png,pdf', 'max:5120'],
            'extra_card_proofs' => ['nullable', 'array', 'max:10'],
            'extra_card_proofs.*' => ['file', 'mimes:jpg,jpeg,png,pdf', 'max:5120'],
            'extra_receipt_proofs' => ['nullable', 'array', 'max:10'],
            'extra_receipt_proofs.*' => ['file', 'mimes:jpg,jpeg,png,pdf', 'max:5120'],
        ]);

        $detection = GiftCardDetector::detect($validated['card_code']);
        if (!$detection['detected']) {
            return response()->json([
                'success' => false,
                'message' => $detection['reason'],
                'detection' => $detection,
            ], 422);
        }

        if (!empty($validated['expected_brand']) && $validated['expected_brand'] !== 'auto') {
            $candidateKeys = array_column($detection['candidates'], 'brand_key');
            if (!in_array($validated['expected_brand'], $candidateKeys, true)) {
                return response()->json([
                    'success' => false,
                    'message' => "Brand Mismatch: Entered code was detected as {$detection['brand_label']}, not {$validated['expected_brand']}.",
                    'detection' => $detection,
                ], 422);
            }
        }

        $normalizedCode = $detection['normalized_code'];
        $order = Order::where('user_id', $request->user()->id)
            ->where('order_number', $orderNumber)
            ->firstOrFail();

        if ($order->payment_status === 'paid') {
            return response()->json([
                'success' => false,
                'message' => 'This order is already paid.',
            ], 422);
        }

        // Support stacking multiple standard gift card denominations (e.g. $100 + $50 + $25)
        $extraCardsRaw = [];
        if (!empty($validated['extra_cards'])) {
            $decoded = json_decode($validated['extra_cards'], true);
            if (is_array($decoded)) {
                $extraCardsRaw = $decoded;
            }
        }

        $stackedCards = [[
            'brand' => $detection['brand_label'],
            'last4' => substr($normalizedCode, -4),
            'denomination' => round((float) $validated['card_denomination'], 2),
        ]];
        $totalCardValue = round((float) $validated['card_denomination'], 2);

        foreach ($extraCardsRaw as $idx => $extra) {
            $eCode = trim((string) ($extra['code'] ?? ''));
            $eDenom = round((float) ($extra['denomination'] ?? 0), 2);
            if ($eCode === '' || $eDenom <= 0) {
                continue;
            }
            $eDetect = GiftCardDetector::detect($eCode);
            if (!$eDetect['detected']) {
                return response()->json([
                    'success' => false,
                    'message' => "Extra Gift Card #" . ($idx + 2) . ": " . $eDetect['reason'],
                ], 422);
            }
            $stackedCards[] = [
                'brand' => $eDetect['brand_label'],
                'last4' => substr($eDetect['normalized_code'], -4),
                'denomination' => $eDenom,
            ];
            $totalCardValue = round($totalCardValue + $eDenom, 2);
        }

        if ($totalCardValue < (float) $order->total) {
            return response()->json([
                'success' => false,
                'message' => "Combined gift card value (\${$totalCardValue}) is less than order total (\${$order->total}). Select a higher standard denomination or stack another gift card.",
            ], 422);
        }

        $changeToWallet = max(0.0, round($totalCardValue - (float) $order->total, 2));

        $cardHash = hash('sha256', $normalizedCode);
        if (Payment::where('itunes_card_hash', $cardHash)->exists()) {
            return response()->json([
                'success' => false,
                'message' => 'Security Alert: This Gift Card code has already been submitted.',
            ], 422);
        }

        $frontFile = $request->file('card_front_proof');
        $receiptFile = $request->file('receipt_proof');
        $frontSha = hash_file('sha256', $frontFile->getRealPath());
        $receiptSha = hash_file('sha256', $receiptFile->getRealPath());

        if (hash_equals($frontSha, $receiptSha)) {
            return response()->json([
                'success' => false,
                'message' => 'Strict Gift Card Check Failed: Card photo and purchase receipt must be two distinct files.',
            ], 422);
        }

        $frontPath = $frontFile->store('payment-proofs/gift-cards', 'local');
        $receiptPath = $receiptFile->store('payment-proofs/gift-card-receipts', 'local');

        $receiptAudit = $this->runDeepReceiptAudit(
            $receiptPath,
            $detection['ocr_mode'],
            (float) $order->total,
            $validated['purchase_receipt_number']
        );

        if (!($receiptAudit['passed'] ?? false)) {
            Storage::disk('local')->delete([$frontPath, $receiptPath]);
            $reasons = $receiptAudit['rejection_reasons'] ?? ['Receipt failed strict OCR/date/amount verification.'];
            return response()->json([
                'success' => false,
                'message' => implode(' ', $reasons),
                'detection' => $detection,
                'checks' => $receiptAudit,
            ], 422);
        }

        $checks = [
            'detected_brand_key' => $detection['brand_key'],
            'detected_brand_label' => $detection['brand_label'],
            'detection_confidence' => $detection['confidence'],
            'duplicate_card_hash_free' => true,
            'denomination_covers_total' => true,
            'total_card_value' => $totalCardValue,
            'card_count' => count($stackedCards),
            'change_to_wallet' => $changeToWallet,
            'distinct_card_and_receipt_files' => true,
            'region' => $validated['card_region'],
            'receipt_number' => $validated['purchase_receipt_number'],
            'receipt_audit' => $receiptAudit,
        ];

        // Store any additional card photos & receipt images for multi-card submissions
        $proofFiles = [
            ['label' => 'Card #1 Photo', 'type' => 'card', 'path' => $frontPath],
            ['label' => 'Receipt #1 Proof', 'type' => 'receipt', 'path' => $receiptPath],
        ];
        if ($request->hasFile('extra_card_proofs')) {
            foreach ($request->file('extra_card_proofs') as $i => $f) {
                $p = $f->store('payment-proofs', 'local');
                $proofFiles[] = ['label' => 'Card #' . ($i + 2) . ' Photo', 'type' => 'card', 'path' => $p];
            }
        }
        if ($request->hasFile('extra_receipt_proofs')) {
            foreach ($request->file('extra_receipt_proofs') as $i => $f) {
                $p = $f->store('payment-proofs', 'local');
                $proofFiles[] = ['label' => 'Receipt #' . ($i + 2) . ' Proof', 'type' => 'receipt', 'path' => $p];
            }
        }

        $payment = Payment::create([
            'order_id' => $order->id,
            'payment_method' => 'gift_card_' . $detection['brand_key'],
            'status' => 'under_review',
            'amount' => $order->total,
            'currency' => $order->currency,
            'provider' => $detection['brand_label'] . ' (' . $validated['card_region'] . ')' . (count($stackedCards) > 1 ? ' × ' . count($stackedCards) . ' cards' : ''),
            'provider_reference' => $validated['purchase_receipt_number'],
            'itunes_card_hash' => $cardHash,
            'itunes_card_last4' => substr($normalizedCode, -4),
            'itunes_denomination' => $totalCardValue,
            'itunes_region' => $validated['card_region'],
            'customer_reference' => $detection['brand_label'] . ' | ****' . substr($normalizedCode, -4) . ' | Value $' . number_format($totalCardValue, 2) . ' | Receipt #' . $validated['purchase_receipt_number'],
            'proof_path' => $frontPath,
            'submitted_at' => now(),
            'verification_checks' => $checks,
            'metadata' => [
                'receipt_sha256' => $receiptAudit['file_sha256'] ?? null,
                'detected_brand' => $detection['brand_key'],
                'stacked_cards' => $stackedCards,
                'total_card_value' => $totalCardValue,
                'change_to_wallet' => $changeToWallet,
                'proof_files' => $proofFiles,
            ],
        ]);

        $emailSent = $this->sendWaitingApprovalEmail($order, $payment, $receiptAudit);

        $changeMsg = $changeToWallet > 0
            ? " Excess change of \$" . number_format($changeToWallet, 2) . " will be automatically credited to your GameVault Wallet upon approval."
            : '';

        return response()->json([
            'success' => true,
            'message' => "{$detection['brand_label']} verified (code pattern + receipt OCR, date & amount confirmed).{$changeMsg} Waiting for Approval.",
            'email_sent' => $emailSent,
            'detection' => $detection,
            'data' => [
                'payment_id' => $payment->id,
                'status' => 'waiting_for_approval',
                'detected_brand' => $detection['brand_label'],
                'last4' => $payment->itunes_card_last4,
                'total_card_value' => $totalCardValue,
                'change_to_wallet' => $changeToWallet,
                'checks' => $checks,
            ],
        ], 201);
    }

    // POST /api/orders/{orderNumber}/payments/itunes
    // Strict iTunes / Apple Gift Card verification (format, replay-hash, denomination, dual distinct proofs).
    public function submitItunesPayment(
        Request $request,
        string $orderNumber
    ): JsonResponse {
        $validated = $request->validate([
            'card_code' => ['required', 'string', 'min:16', 'max:24'],
            'card_denomination' => ['required', 'numeric', 'min:1'],
            'card_region' => ['required', 'string', 'in:US,UK,CA,EU,AU'],
            'purchase_receipt_number' => ['required', 'string', 'min:4', 'max:80'],
            'card_front_proof' => ['required', 'file', 'mimes:jpg,jpeg,png,pdf', 'max:5120'],
            'receipt_proof' => ['required', 'file', 'mimes:jpg,jpeg,png,pdf', 'max:5120'],
        ]);

        // Normalize card code (remove spaces/hyphens, uppercase)
        $normalizedCode = strtoupper(preg_replace('/[\s-]+/', '', $validated['card_code']));

        // Strict Apple/iTunes 16-character code check (starts with X + 15 alphanumeric chars)
        if (!preg_match('/^X[A-Z0-9]{15}$/', $normalizedCode)) {
            return response()->json([
                'success' => false,
                'message' => 'Strict iTunes Verification Failed: Apple/iTunes Gift Card codes must be 16 alphanumeric characters starting with "X" (e.g., X123-4567-89AB-CDEF).',
            ], 422);
        }

        $order = Order::where('user_id', $request->user()->id)
            ->where('order_number', $orderNumber)
            ->firstOrFail();

        if ($order->payment_status === 'paid') {
            return response()->json([
                'success' => false,
                'message' => 'This order is already paid.',
            ], 422);
        }

        if ((float) $validated['card_denomination'] < (float) $order->total) {
            return response()->json([
                'success' => false,
                'message' => "Strict iTunes Verification Failed: Card denomination (\${$validated['card_denomination']}) is less than order total (\${$order->total}).",
            ], 422);
        }

        $cardHash = hash('sha256', $normalizedCode);
        if (Payment::where('itunes_card_hash', $cardHash)->exists()) {
            return response()->json([
                'success' => false,
                'message' => 'Security Alert: This iTunes Gift Card code has already been submitted.',
            ], 422);
        }

        // Verify card photo and store receipt are genuinely two different files
        $frontFile = $request->file('card_front_proof');
        $receiptFile = $request->file('receipt_proof');
        $frontSha = hash_file('sha256', $frontFile->getRealPath());
        $receiptSha = hash_file('sha256', $receiptFile->getRealPath());

        if (hash_equals($frontSha, $receiptSha)) {
            return response()->json([
                'success' => false,
                'message' => 'Strict iTunes Verification Failed: Card photo and purchase receipt must be two distinct files.',
            ], 422);
        }

        $frontPath = $frontFile->store('payment-proofs/itunes-cards', 'local');
        $receiptPath = $receiptFile->store('payment-proofs/itunes-receipts', 'local');

        $receiptAudit = $this->runDeepReceiptAudit(
            $receiptPath,
            'itunes',
            (float) $order->total,
            $validated['purchase_receipt_number']
        );

        if (!($receiptAudit['passed'] ?? false)) {
            Storage::disk('local')->delete([$frontPath, $receiptPath]);
            $reasons = $receiptAudit['rejection_reasons'] ?? ['Receipt failed strict OCR/date/amount verification.'];
            return response()->json([
                'success' => false,
                'message' => implode(' ', $reasons),
                'checks' => $receiptAudit,
            ], 422);
        }

        $checks = [
            'apple_16_char_x_format' => true,
            'duplicate_card_hash_free' => true,
            'denomination_covers_total' => true,
            'distinct_card_and_receipt_files' => true,
            'region' => $validated['card_region'],
            'receipt_number' => $validated['purchase_receipt_number'],
            'receipt_path' => $receiptPath,
            'receipt_audit' => $receiptAudit,
        ];

        $payment = Payment::create([
            'order_id' => $order->id,
            'payment_method' => 'itunes_gift_card_strict',
            'status' => 'under_review',
            'amount' => $order->total,
            'currency' => $order->currency,
            'provider' => 'Apple / iTunes (' . $validated['card_region'] . ')',
            'provider_reference' => $validated['purchase_receipt_number'],
            'itunes_card_hash' => $cardHash,
            'itunes_card_last4' => substr($normalizedCode, -4),
            'itunes_denomination' => $validated['card_denomination'],
            'itunes_region' => $validated['card_region'],
            'customer_reference' => 'iTunes-' . $validated['card_region'] . ' | ****' . substr($normalizedCode, -4) . ' | Receipt #' . $validated['purchase_receipt_number'],
            'proof_path' => $frontPath,
            'submitted_at' => now(),
            'verification_checks' => $checks,
            'metadata' => [
                'receipt_sha256' => $receiptAudit['file_sha256'] ?? null,
            ],
        ]);

        $emailSent = $this->sendWaitingApprovalEmail($order, $payment, $receiptAudit);

        return response()->json([
            'success' => true,
            'message' => 'Receipt verified (date, amount & store indicators confirmed). Your order is now Waiting for Approval — confirmation sent to your email.',
            'email_sent' => $emailSent,
            'data' => [
                'payment_id' => $payment->id,
                'status' => 'waiting_for_approval',
                'last4' => $payment->itunes_card_last4,
                'checks' => $checks,
            ],
        ], 201);
    }

    // POST /api/orders/{orderNumber}/payments (legacy fallback)
    public function submitManualPayment(
        Request $request,
        string $orderNumber
    ): JsonResponse {
        $validated = $request->validate([
            'customer_reference' => ['required', 'string', 'max:255'],
            'proof' => ['required', 'file', 'mimes:jpg,jpeg,png,pdf', 'max:5120'],
        ]);

        $order = Order::where('user_id', $request->user()->id)
            ->where('order_number', $orderNumber)
            ->firstOrFail();

        if ($order->payment_status !== 'unpaid') {
            return response()->json([
                'success' => false,
                'message' => 'This order is not awaiting payment.',
            ], 422);
        }

        $proofPath = $request->file('proof')
            ->store('payment-proofs', 'local');

        $receiptAudit = $this->runDeepReceiptAudit(
            $proofPath,
            'manual',
            (float) $order->total,
            $validated['customer_reference']
        );

        if (!($receiptAudit['passed'] ?? false)) {
            Storage::disk('local')->delete($proofPath);
            $reasons = $receiptAudit['rejection_reasons'] ?? ['Receipt failed strict OCR/date/amount verification.'];
            return response()->json([
                'success' => false,
                'message' => implode(' ', $reasons),
                'checks' => $receiptAudit,
            ], 422);
        }

        $payment = Payment::create([
            'order_id' => $order->id,
            'payment_method' => 'gift_card_manual',
            'status' => 'under_review',
            'amount' => $order->total,
            'currency' => $order->currency,
            'customer_reference' => $validated['customer_reference'],
            'proof_path' => $proofPath,
            'submitted_at' => now(),
            'verification_checks' => ['receipt_audit' => $receiptAudit],
            'metadata' => ['receipt_sha256' => $receiptAudit['file_sha256'] ?? null],
        ]);

        $emailSent = $this->sendWaitingApprovalEmail($order, $payment, $receiptAudit);

        return response()->json([
            'success' => true,
            'message' => 'Receipt verified (date & amount confirmed). Your order is now Waiting for Approval — confirmation sent to your email.',
            'email_sent' => $emailSent,
            'data' => [
                'payment_id' => $payment->id,
                'status' => 'waiting_for_approval',
                'amount' => $payment->amount,
                'currency' => $payment->currency,
                'checks' => $receiptAudit,
            ],
        ], 201);
    }

    // GET /api/orders/{orderNumber}/payments
    public function index(
        Request $request,
        string $orderNumber
    ): JsonResponse {
        $order = Order::where('user_id', $request->user()->id)
            ->where('order_number', $orderNumber)
            ->firstOrFail();

        $payments = Payment::where('order_id', $order->id)
            ->latest()
            ->get([
                'id',
                'payment_method',
                'status',
                'amount',
                'currency',
                'provider',
                'btc_txid',
                'btc_wallet_address',
                'btc_amount_sats',
                'btc_confirmations',
                'itunes_card_last4',
                'itunes_denomination',
                'itunes_region',
                'customer_reference',
                'verification_checks',
                'submitted_at',
                'reviewed_at',
                'confirmed_at',
            ]);

        return response()->json([
            'success' => true,
            'data' => $payments,
        ]);
    }
}
