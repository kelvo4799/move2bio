<?php

namespace App\Modules\Subscriptions\Support;

use Illuminate\Validation\ValidationException;

class PaymentGateways
{
    public function make(string $gateway): PaymentGateway
    {
        return match ($gateway) {
            'paystack' => app(PaystackGateway::class),
            'crypto' => app(CryptoGateway::class),
            default => throw ValidationException::withMessages([
                'gateway' => ['The selected payment gateway is invalid.'],
            ]),
        };
    }
}
