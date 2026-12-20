<?php

namespace App\Mail;

use App\Models\User;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Address;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class WelcomeVerificationMail extends Mailable
{
    use Queueable, SerializesModels;

    public string $memberName;
    public string $memberEmail;
    public string $memberLocation;
    public string $memberCode;
    public string $verifyUrl;
    public string $heroBannerUrl;
    public string $digitalBannerUrl;
    public string $physicalBannerUrl;

    public function __construct(
        public readonly User $user,
        public readonly string $verificationToken,
    ) {
        $frontendUrl = rtrim(env('FRONTEND_URL', 'http://localhost:3000'), '/');

        $this->memberName = $user->name;
        $this->memberEmail = $user->email;
        $locationParts = array_filter([$user->city, $user->country]);
        $this->memberLocation = $locationParts ? implode(', ', $locationParts) : 'Global Member';
        $this->memberCode = 'GV-' . str_pad((string) $user->id, 5, '0', STR_PAD_LEFT);
        $this->verifyUrl = $frontendUrl . '/verify-email?token=' . urlencode($verificationToken) . '&email=' . urlencode($user->email);

        $this->heroBannerUrl = $frontendUrl . '/assets/games/gta-vi-4k.jpg';
        $this->digitalBannerUrl = $frontendUrl . '/assets/games/cyberpunk-2077-4k.jpg';
        $this->physicalBannerUrl = $frontendUrl . '/assets/physical/nvidia-5090-hero-bg.jpg';
    }

    public function envelope(): Envelope
    {
        return new Envelope(
            from: new Address(
                env('MAIL_FROM_ADDRESS', 'welcome@gamevault.gg'),
                env('MAIL_FROM_NAME', 'GameVault Membership'),
            ),
            subject: "Welcome to GameVault, {$this->memberName} — Verify Your Membership",
        );
    }

    public function content(): Content
    {
        return new Content(
            html: 'emails.auth.welcome-verify',
            text: 'emails.auth.welcome-verify-text',
        );
    }

    public function attachments(): array
    {
        return [];
    }
}
