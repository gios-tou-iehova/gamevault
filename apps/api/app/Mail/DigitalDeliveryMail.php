<?php

namespace App\Mail;

use App\Models\Order;
use App\Models\OrderItem;
use App\Models\VaultKey;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Address;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

/**
 * DigitalDeliveryMail — sent for NON-VISUAL order items after key assignment.
 *
 * Security rules applied here:
 * - The raw (decrypted) key is NEVER passed to the template.
 * - The template receives only the masked preview and the authenticated
 *   "Open in My Orders" link. The customer reveals the full key by
 *   clicking that link and authenticating.
 * - Reply-To is set from DROPS_REPLY_TO_EMAIL env so replies reach support,
 *   not a no-reply black hole.
 */
class DigitalDeliveryMail extends Mailable
{
    use Queueable, SerializesModels;

    public string $maskedKey;
    public string $myOrdersUrl;
    public string $orderNumber;
    public string $productName;
    public string $sku;
    public string $division;
    public string $platform;
    public string $region;
    public string $denomination;
    public string $orderDate;
    public string $supportEmail;

    public function __construct(
        public readonly Order $order,
        public readonly OrderItem $item,
        public readonly VaultKey $vaultKey,
    ) {
        $appUrl = rtrim(config('app.url', 'http://localhost:3000'), '/');

        $this->maskedKey     = $vaultKey->masked();
        $this->myOrdersUrl   = rtrim(env('FRONTEND_URL', $appUrl), '/')
                               . '/orders/' . urlencode($order->order_number);
        $this->orderNumber   = $order->order_number;
        $this->productName   = $item->product_name;
        $this->sku           = $vaultKey->sku ?? ($item->product?->sku ?? 'N/A');
        $this->division      = $item->division;
        $this->platform      = $vaultKey->platform ?? 'Universal';
        $this->region        = $vaultKey->region ?? 'Global';
        $this->denomination  = $vaultKey->denomination ?? '';
        $this->orderDate     = $order->created_at->format('d M Y');
        $this->supportEmail  = env('DROPS_REPLY_TO_EMAIL', 'support@gamevault.gg');
    }

    public function envelope(): Envelope
    {
        return new Envelope(
            from: new Address(
                env('DROPS_FROM_EMAIL', config('mail.from.address')),
                env('DROPS_FROM_NAME', 'GameVault Drops'),
            ),
            replyTo: [
                new Address(
                    env('DROPS_REPLY_TO_EMAIL', config('mail.from.address')),
                    env('DROPS_FROM_NAME', 'GameVault Support'),
                ),
            ],
            subject: "Your GameVault Drop is Ready — {$this->productName}",
        );
    }

    public function content(): Content
    {
        return new Content(
            html: 'emails.digital.delivery',
            text: 'emails.digital.delivery-text',
        );
    }

    public function attachments(): array
    {
        return [];
    }
}
