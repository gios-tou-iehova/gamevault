<?php

namespace App\Mail;

use App\Models\Order;
use App\Models\Payment;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Address;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class ReceiptUnderReviewMail extends Mailable
{
    use Queueable, SerializesModels;

    public string $memberName;
    public string $orderNumber;
    public string $paymentMethodLabel;
    public string $amountFormatted;
    public string $detectedDates;
    public string $orderUrl;

    public function __construct(
        public readonly Order $order,
        public readonly Payment $payment,
        public readonly array $receiptAudit = [],
    ) {
        $frontendUrl = rtrim(env('FRONTEND_URL', 'http://localhost:3000'), '/');

        $this->memberName = $order->user?->name ?? 'Member';
        $this->orderNumber = $order->order_number;
        $this->paymentMethodLabel = strtoupper(str_replace('_', ' ', $payment->payment_method));
        $this->amountFormatted = ($order->currency ?? 'USD') . ' ' . number_format((float) $order->total, 2);
        $dates = $receiptAudit['extracted_dates'] ?? [];
        $this->detectedDates = $dates ? implode(', ', $dates) : now()->format('Y-m-d');
        $this->orderUrl = $frontendUrl . '/orders/' . urlencode($order->order_number);
    }

    public function envelope(): Envelope
    {
        return new Envelope(
            from: new Address(
                env('MAIL_FROM_ADDRESS', 'payments@gamevault.gg'),
                env('MAIL_FROM_NAME', 'GameVault Verification'),
            ),
            subject: "Receipt Verified — Waiting for Approval ({$this->orderNumber})",
        );
    }

    public function content(): Content
    {
        return new Content(
            html: 'emails.payments.waiting-approval',
            text: 'emails.payments.waiting-approval-text',
        );
    }

    public function attachments(): array
    {
        return [];
    }
}
