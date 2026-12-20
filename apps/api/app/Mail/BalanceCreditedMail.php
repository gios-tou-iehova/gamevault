<?php

namespace App\Mail;

use App\Models\User;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class BalanceCreditedMail extends Mailable
{
    use Queueable, SerializesModels;

    public string $dashboardUrl;

    public function __construct(
        public User $user,
        public float $amountAdded,
        public float $newBalance,
        public string $note = 'Account Credit'
    ) {
        $frontendUrl = rtrim((string) env('FRONTEND_URL', 'http://localhost:3000'), '/');
        $this->dashboardUrl = $frontendUrl . '/dashboard';
    }

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'GameVault Balance Updated — +$' . number_format($this->amountAdded, 2) . ' Credited'
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.balance-credited'
        );
    }
}
