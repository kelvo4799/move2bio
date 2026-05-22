<?php

namespace App\Modules\Subscriptions\Support;

use App\Modules\Subscriptions\Models\Payment;
use Illuminate\Support\Facades\Http;

class PaystackGateway implements PaymentGateway
{
    private string $baseUrl = 'https://api.paystack.co';

    public function initialize(Payment $payment): array
    {
        $response = Http::withToken($this->secretKey())
            ->acceptJson()
            ->post("{$this->baseUrl}/transaction/initialize", [
                'email' => $payment->user->email,
                'amount' => $payment->amount,
                'currency' => $payment->currency,
                'reference' => $payment->reference,
                'callback_url' => config('services.paystack.callback_url'),
                'metadata' => [
                    'tenant_id' => $payment->tenant_id,
                    'user_id' => $payment->user_id,
                    'plan_key' => $payment->plan_key,
                    'payment_id' => $payment->id,
                ],
            ])
            ->throw()
            ->json();

        return [
            'checkout_url' => data_get($response, 'data.authorization_url'),
            'external_id' => data_get($response, 'data.access_code'),
            'raw' => $response,
        ];
    }

    public function verify(Payment $payment): array
    {
        $response = Http::withToken($this->secretKey())
            ->acceptJson()
            ->get("{$this->baseUrl}/transaction/verify/{$payment->reference}")
            ->throw()
            ->json();

        return [
            'paid' => data_get($response, 'data.status') === 'success',
            'status' => data_get($response, 'data.status', 'failed'),
            'paid_at' => data_get($response, 'data.paid_at'),
            'raw' => $response,
        ];
    }

    private function secretKey(): string
    {
        return (string) config('services.paystack.secret_key');
    }
}
