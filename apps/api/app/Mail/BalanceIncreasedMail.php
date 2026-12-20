<?php

namespace App\Mail;

use App\Models\Investment;
use App\Models\User;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class BalanceIncreasedMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public readonly User       $member,
        public readonly Investment $investment,
        public readonly float      $amountAdded,
        public readonly float      $newBalance,
        public readonly string     $adminMessage,
    ) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: '💰 Your GameVault Investment Balance Just Increased!',
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.balance-increased',
            with: [
                'member'       => $this->member,
                'investment'   => $this->investment,
                'amountAdded'  => $this->amountAdded,
                'newBalance'   => $this->newBalance,
                'adminMessage' => $this->adminMessage,
                'progress'     => $this->investment->progressPercent(),
                'dashboardUrl' => rtrim(env('FRONTEND_URL', 'http://localhost:3000'), '/') . '/dashboard',
            ],
        );
    }
}
