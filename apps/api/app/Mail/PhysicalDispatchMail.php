<?php

namespace App\Mail;

use App\Models\Order;
use App\Models\OrderItem;
use App\Models\PhysicalAllocation;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Address;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

/**
 * PhysicalDispatchMail — sent for VISUAL order items when dispatch is confirmed.
 *
 * Contains: order ID, product name, edition number, carrier, tracking link,
 * and the authenticated "My Orders" link for status updates.
 */
class PhysicalDispatchMail extends Mailable
{
    use Queueable, SerializesModels;

    public string $myOrdersUrl;
    public string $orderNumber;
    public string $productName;
    public string $editionNumber;
    public string $carrier;
    public string $trackingNumber;
    public string $trackingUrl;
    public string $dispatchStatus;
    public string $orderDate;
    public string $supportEmail;
    public bool $hasTracking;

    public function __construct(
        public readonly Order $order,
        public readonly OrderItem $item,
        public readonly PhysicalAllocation $allocation,
    ) {
        $appUrl = rtrim(config('app.url', 'http://localhost:3000'), '/');

        $this->myOrdersUrl    = rtrim(env('FRONTEND_URL', $appUrl), '/')
                                . '/orders/' . urlencode($order->order_number);
        $this->orderNumber    = $order->order_number;
        $this->productName    = $item->product_name;
        $this->editionNumber  = $allocation->edition_number ?? '';
        $this->carrier        = $allocation->carrier ?? 'Your courier';
        $this->trackingNumber = $allocation->tracking_number ?? '';
        $this->trackingUrl    = $allocation->tracking_url ?? '';
        $this->dispatchStatus = $allocation->dispatch_status;
        $this->orderDate      = $order->created_at->format('d M Y');
        $this->supportEmail   = env('DROPS_REPLY_TO_EMAIL', 'support@gamevault.gg');
        $this->hasTracking    = ! empty($this->trackingNumber);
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
            subject: "Your GameVault Order Has Been Dispatched — {$this->productName}",
        );
    }

    public function content(): Content
    {
        return new Content(
            html: 'emails.physical.dispatch',
            text: 'emails.physical.dispatch-text',
        );
    }

    public function attachments(): array
    {
        return [];
    }
}
