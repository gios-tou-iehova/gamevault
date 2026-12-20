<?php

namespace App\Mail;

use App\Models\Order;
use App\Models\User;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class PaymentApprovedDispatchMail extends Mailable
{
    use Queueable, SerializesModels;

    public string $dashboardUrl;
    public string $itemSummary;

    public function __construct(
        public User $user,
        public Order $order,
        public ?string $reviewNote = null
    ) {
        $frontendUrl = rtrim((string) env('FRONTEND_URL', 'http://localhost:3000'), '/');
        $this->dashboardUrl = $frontendUrl . '/dashboard';
        $this->itemSummary = $order->items
            ->map(fn ($i) => $i->product_name . ' × ' . $i->quantity)
            ->implode(', ');
    }

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: "GameVault Payment Approved — Driver On The Way ({$this->order->order_number})"
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.payment-approved-dispatch'
        );
    }
}
