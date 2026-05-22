<?php

namespace App\Support\Mail;

use Illuminate\Contracts\Mail\Mailable;
use Illuminate\Support\Facades\Mail;

class MailDispatcher
{
    public function to(string $recipient, Mailable $mailable): void
    {
        Mail::to($recipient)->send($mailable);
    }
}
