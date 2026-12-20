<?php

namespace App\Services;

class GiftCardDetector
{
    /**
     * Detect gift card brand from raw user input using known issuer code structures.
     *
     * @return array{
     *   detected: bool,
     *   brand_key: string,
     *   brand_label: string,
     *   confidence: string,
     *   normalized_code: string,
     *   length: int,
     *   candidates: list<array{brand_key: string, brand_label: string, reason: string}>,
     *   ocr_mode: string,
     *   reason: string
     * }
     */
    public static function detect(string $rawCode): array
    {
        $trimmed = strtoupper(trim($rawCode));
        $normalized = preg_replace('/[^A-Z0-9]/', '', $trimmed) ?? '';
        $len = strlen($normalized);
        $hasHyphens = str_contains($trimmed, '-');
        $groups = $hasHyphens ? array_map('strlen', explode('-', $trimmed)) : [];

        $candidates = [];

        // 1. Xbox / Microsoft (25 alphanumeric chars, typically 5-5-5-5-5)
        if ($len === 25 && preg_match('/^[A-Z0-9]{25}$/', $normalized)) {
            $candidates[] = [
                'brand_key' => 'xbox',
                'brand_label' => 'Xbox / Microsoft Gift Card',
                'reason' => '25-character alphanumeric (5×5) Microsoft/Xbox format',
            ];
        }

        // 2. Apple / iTunes (16 alphanumeric chars starting with X)
        if ($len === 16 && preg_match('/^X[A-Z0-9]{15}$/', $normalized)) {
            $candidates[] = [
                'brand_key' => 'apple_itunes',
                'brand_label' => 'Apple / iTunes Gift Card',
                'reason' => '16-character alphanumeric starting with "X"',
            ];
        }

        // 3. Nintendo eShop (16 alphanumeric chars starting with B0, C0, or E0)
        if ($len === 16 && preg_match('/^[BCE]0[A-Z0-9]{14}$/', $normalized)) {
            $candidates[] = [
                'brand_key' => 'nintendo',
                'brand_label' => 'Nintendo eShop Gift Card',
                'reason' => '16-character alphanumeric starting with B0/C0/E0',
            ];
        }

        // 4. Amazon Gift Card (14 or 15 alphanumeric chars, often 4-6-4 or 4-6-5)
        if (
            ($len === 14 || $len === 15) &&
            preg_match('/^[A-Z0-9]+$/', $normalized) &&
            preg_match('/[A-Z]/', $normalized) &&
            preg_match('/[0-9]/', $normalized)
        ) {
            if ($groups === [4, 6, 4] || $groups === [4, 6, 5] || $len === 14) {
                $candidates[] = [
                    'brand_key' => 'amazon',
                    'brand_label' => 'Amazon Gift Card',
                    'reason' => "{$len}-character mixed alphanumeric Amazon claim code",
                ];
            }
        }

        // 5. Steam Wallet Code (15 alphanumeric chars, typically 5-5-5)
        if ($len === 15 && preg_match('/^[A-Z0-9]{15}$/', $normalized)) {
            if ($groups === [5, 5, 5] || empty($groups)) {
                $candidates[] = [
                    'brand_key' => 'steam',
                    'brand_label' => 'Steam Wallet Gift Card',
                    'reason' => '15-character alphanumeric (5-5-5) Steam Wallet format',
                ];
            }
        }

        // 6. PlayStation Store / PSN (12 alphanumeric chars, typically 4-4-4)
        if ($len === 12 && preg_match('/^[A-Z0-9]{12}$/', $normalized) && preg_match('/[A-Z]/', $normalized)) {
            $candidates[] = [
                'brand_key' => 'playstation',
                'brand_label' => 'PlayStation Store (PSN) Card',
                'reason' => '12-character alphanumeric (4-4-4) PSN voucher format',
            ];
        }

        // 7. Google Play Gift Card (16 or 20 alphanumeric chars not starting with X)
        if (
            ($len === 16 || $len === 20) &&
            preg_match('/^[A-Z0-9]+$/', $normalized) &&
            !str_starts_with($normalized, 'X') &&
            preg_match('/[A-Z]/', $normalized) &&
            preg_match('/[0-9]/', $normalized)
        ) {
            $candidates[] = [
                'brand_key' => 'google_play',
                'brand_label' => 'Google Play Gift Card',
                'reason' => "{$len}-character alphanumeric Google Play redeem code",
            ];
        }

        // 8. Razer Gold / Roblox numeric PINs
        if (preg_match('/^[0-9]+$/', $normalized)) {
            if ($len === 14 || $len === 16) {
                $candidates[] = [
                    'brand_key' => 'razer_gold',
                    'brand_label' => 'Razer Gold PIN',
                    'reason' => "{$len}-digit numeric Razer Gold PIN",
                ];
            }
            if ($len === 10 || $len === 12) {
                $candidates[] = [
                    'brand_key' => 'roblox',
                    'brand_label' => 'Roblox Gift Card',
                    'reason' => "{$len}-digit numeric Roblox PIN",
                ];
            }
        }

        if (empty($candidates)) {
            return [
                'detected' => false,
                'brand_key' => 'unknown',
                'brand_label' => 'Unrecognized Gift Card Format',
                'confidence' => 'none',
                'normalized_code' => $normalized,
                'length' => $len,
                'candidates' => [],
                'ocr_mode' => 'manual',
                'reason' => 'Code does not match any supported gift card format (Apple/iTunes, Amazon, Steam, PlayStation, Xbox, Google Play, Nintendo, Roblox, Razer Gold).',
            ];
        }

        $primary = $candidates[0];
        $confidence = count($candidates) === 1 ? 'high' : 'medium';

        return [
            'detected' => true,
            'brand_key' => $primary['brand_key'],
            'brand_label' => $primary['brand_label'],
            'confidence' => $confidence,
            'normalized_code' => $normalized,
            'length' => $len,
            'candidates' => $candidates,
            'ocr_mode' => $primary['brand_key'] === 'apple_itunes' ? 'itunes' : 'gift_card_' . $primary['brand_key'],
            'reason' => $primary['reason'],
        ];
    }
}
