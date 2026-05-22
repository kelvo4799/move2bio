<?php

namespace App\Modules\Subscriptions\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Auth\Models\User;
use App\Modules\Subscriptions\Actions\CreateCheckout;
use App\Modules\Subscriptions\Http\Requests\CreateCheckoutRequest;
use App\Modules\Subscriptions\Models\Subscription;
use App\Modules\Subscriptions\Support\Plans;
use App\Support\Http\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SubscriptionController extends Controller
{
    public function __construct(private ApiResponse $response) {}

    public function plans(Plans $plans): JsonResponse
    {
        return $this->response->success([
            'plans' => $plans->all()->all(),
            'gateways' => ['paystack', 'crypto'],
        ]);
    }

    public function show(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $subscription = Subscription::query()
            ->where('tenant_id', $user->tenant_id)
            ->latest()
            ->first();

        return $this->response->success([
            'subscription' => $subscription ? $this->payload($subscription) : null,
        ]);
    }

    public function checkout(CreateCheckoutRequest $request, CreateCheckout $createCheckout): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();
        $data = $request->validated();

        $payment = $createCheckout->execute($user, $data['plan'], $data['gateway']);

        return $this->response->success([
            'payment' => [
                'id' => $payment->id,
                'reference' => $payment->reference,
                'gateway' => $payment->gateway,
                'status' => $payment->status,
                'amount' => $payment->amount,
                'currency' => $payment->currency,
                'checkout_url' => $payment->checkout_url,
            ],
        ], 'Checkout created.', 201);
    }

    private function payload(Subscription $subscription): array
    {
        return [
            'id' => $subscription->id,
            'plan_key' => $subscription->plan_key,
            'gateway' => $subscription->gateway,
            'status' => $subscription->status,
            'starts_at' => $subscription->starts_at?->toISOString(),
            'ends_at' => $subscription->ends_at?->toISOString(),
            'renews_at' => $subscription->renews_at?->toISOString(),
        ];
    }
}
