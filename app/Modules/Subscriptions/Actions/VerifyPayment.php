<?php

namespace App\Modules\Subscriptions\Actions;

use App\Modules\Subscriptions\Models\Payment;
use App\Modules\Subscriptions\Models\Subscription;
use App\Modules\Subscriptions\Support\PaymentGateways;
use App\Modules\Subscriptions\Support\Plans;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

class VerifyPayment
{
    public function __construct(
        private PaymentGateways $gateways,
        private Plans $plans,
    ) {}

    public function execute(Payment $payment): Payment
    {
        $result = $this->gateways->make($payment->gateway)->verify($payment);

        return DB::transaction(function () use ($payment, $result): Payment {
            if (! $result['paid']) {
                $payment->forceFill([
                    'status' => $result['status'],
                    'metadata' => [
                        ...($payment->metadata ?? []),
                        'verification_response' => $result['raw'],
                    ],
                ])->save();

                return $payment->refresh();
            }

            $subscription = $this->activateSubscription($payment);

            $payment->forceFill([
                'subscription_id' => $subscription->id,
                'status' => 'paid',
                'paid_at' => $result['paid_at'] ? Carbon::parse($result['paid_at']) : now(),
                'metadata' => [
                    ...($payment->metadata ?? []),
                    'verification_response' => $result['raw'],
                ],
            ])->save();

            return $payment->refresh();
        });
    }

    private function activateSubscription(Payment $payment): Subscription
    {
        $plan = $this->plans->find($payment->plan_key);
        $startsAt = now();
        $renewsAt = $plan['interval'] === 'year'
            ? $startsAt->copy()->addYear()
            : $startsAt->copy()->addMonth();

        return Subscription::query()->updateOrCreate(
            ['tenant_id' => $payment->tenant_id],
            [
                'plan_key' => $payment->plan_key,
                'gateway' => $payment->gateway,
                'status' => 'active',
                'starts_at' => $startsAt,
                'ends_at' => null,
                'renews_at' => $renewsAt,
            ],
        );
    }
}
