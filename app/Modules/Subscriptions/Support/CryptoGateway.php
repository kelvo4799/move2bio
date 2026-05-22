<?php

namespace App\Modules\Subscriptions\Support;

use App\Modules\Subscriptions\Models\Payment;
use Illuminate\Support\Facades\Http;

class CryptoGateway implements PaymentGateway
{
    private string $baseUrl = 'https://api.commerce.coinbase.com';

    public function initialize(Payment $payment): array
    {
        $response = $this->http()
            ->post("{$this->baseUrl}/charges", [
                'name' => "Move2Bio {$payment->plan_key} subscription",
                'description' => "Subscription payment for {$payment->tenant->name}",
                'pricing_type' => 'fixed_price',
                'local_price' => [
                    'amount' => number_format($payment->amount / 100, 2, '.', ''),
                    'currency' => $payment->currency,
                ],
                'metadata' => [
                    'tenant_id' => (string) $payment->tenant_id,
                    'user_id' => (string) $payment->user_id,
                    'plan_key' => $payment->plan_key,
                    'payment_id' => (string) $payment->id,
                    'reference' => $payment->reference,
                ],
                'redirect_url' => config('services.coinbase_commerce.success_url'),
                'cancel_url' => config('services.coinbase_commerce.cancel_url'),
            ])
            ->throw()
            ->json();

        return [
            'checkout_url' => data_get($response, 'data.hosted_url'),
            'external_id' => data_get($response, 'data.code'),
            'raw' => $response,
        ];
    }

    public function verify(Payment $payment): array
    {
        $response = $this->http()
            ->get("{$this->baseUrl}/charges/{$payment->external_id}")
            ->throw()
            ->json();

        $timeline = collect(data_get($response, 'data.timeline', []));
        $completed = $timeline->firstWhere('status', 'COMPLETED');
        $resolved = $timeline->firstWhere('status', 'RESOLVED');

        return [
            'paid' => filled($completed) || filled($resolved),
            'status' => filled($completed) || filled($resolved) ? 'success' : strtolower((string) data_get($timeline->last(), 'status', 'pending')),
            'paid_at' => data_get($completed ?: $resolved, 'time'),
            'raw' => $response,
        ];
    }

    private function http(): \Illuminate\Http\Client\PendingRequest
    {
        return Http::withHeaders([
            'X-CC-Api-Key' => config('services.coinbase_commerce.api_key'),
            'X-CC-Version' => config('services.coinbase_commerce.api_version'),
        ])->acceptJson();
    }
}
