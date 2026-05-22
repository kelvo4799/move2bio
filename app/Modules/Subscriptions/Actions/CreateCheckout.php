<?php

namespace App\Modules\Subscriptions\Actions;

use App\Modules\Auth\Models\User;
use App\Modules\Subscriptions\Models\Payment;
use App\Modules\Subscriptions\Support\PaymentGateways;
use App\Modules\Subscriptions\Support\Plans;
use Illuminate\Support\Str;

class CreateCheckout
{
    public function __construct(
        private Plans $plans,
        private PaymentGateways $gateways,
    ) {}

    public function execute(User $user, string $planKey, string $gateway): Payment
    {
        $plan = $this->plans->find($planKey);

        $payment = Payment::query()->create([
            'tenant_id' => $user->tenant_id,
            'user_id' => $user->id,
            'plan_key' => $plan['key'],
            'gateway' => $gateway,
            'reference' => $this->reference($gateway),
            'amount' => $plan['amount'],
            'currency' => $plan['currency'],
            'status' => 'pending',
            'metadata' => ['plan' => $plan],
        ]);

        $checkout = $this->gateways->make($gateway)->initialize($payment);

        $payment->forceFill([
            'checkout_url' => $checkout['checkout_url'],
            'external_id' => $checkout['external_id'],
            'metadata' => [
                ...($payment->metadata ?? []),
                'gateway_response' => $checkout['raw'],
            ],
        ])->save();

        return $payment->refresh();
    }

    private function reference(string $gateway): string
    {
        return 'm2b_'.$gateway.'_'.Str::lower(Str::random(24));
    }
}
