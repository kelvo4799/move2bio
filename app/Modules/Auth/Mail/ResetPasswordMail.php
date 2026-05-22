<?php

namespace App\Modules\Auth\Mail;

use App\Modules\Auth\Models\User;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class ResetPasswordMail extends Mailable implements ShouldQueue
{
    use Queueable, SerializesModels;

    public string $resetUrl;

    public function __construct(public User $user, public string $token)
    {
        $this->afterCommit();

        $query = http_build_query([
            'organization' => $user->tenant->slug,
            'email' => $user->email,
            'token' => $token,
        ]);

        $this->resetUrl = rtrim((string) config('app.frontend_url', config('app.url')), '/').'/reset-password?'.$query;
    }

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'Reset your Move2Bio password',
        );
    }

    public function content(): Content
    {
        return new Content(
            markdown: 'auth::mail.reset-password',
        );
    }
}
