<?php

use App\Modules\Auth\Models\User;
use App\Modules\Subscriptions\Models\Payment;
use App\Modules\Subscriptions\Models\Subscription;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Laravel\Sanctum\Sanctum;

uses(RefreshDatabase::class);

it('lists subscription plans and supported gateways', function () {
    $user = User::factory()->create();

    Sanctum::actingAs($user);

    $this->getJson('/api/v1/subscription/plans')
        ->assertSuccessful()
        ->assertJsonPath('data.plans.0.key', 'starter')
        ->assertJsonPath('data.plans.1.key', 'pro')
        ->assertJsonPath('data.gateways.0', 'paystack')
        ->assertJsonPath('data.gateways.1', 'crypto');
});

it('creates a paystack checkout and activates a subscription after verification', function () {
    Http::fake([
        'https://api.paystack.co/transaction/initialize' => Http::response([
            'status' => true,
            'data' => [
                'authorization_url' => 'https://checkout.paystack.test/pay',
                'access_code' => 'access-code',
            ],
        ]),
        'https://api.paystack.co/transaction/verify/*' => Http::response([
            'status' => true,
            'data' => [
                'status' => 'success',
                'paid_at' => now()->toISOString(),
            ],
        ]),
    ]);

    $user = User::factory()->create();

    Sanctum::actingAs($user);

    $paymentId = $this->postJson('/api/v1/subscription/checkout', [
        'plan' => 'pro',
        'gateway' => 'paystack',
    ])
        ->assertCreated()
        ->assertJsonPath('message', 'Checkout created.')
        ->assertJsonPath('data.payment.gateway', 'paystack')
        ->assertJsonPath('data.payment.checkout_url', 'https://checkout.paystack.test/pay')
        ->json('data.payment.id');

    $this->postJson("/api/v1/payments/{$paymentId}/verify")
        ->assertSuccessful()
        ->assertJsonPath('message', 'Payment verified.')
        ->assertJsonPath('data.payment.status', 'paid');

    expect(Payment::query()->whereKey($paymentId)->value('subscription_id'))->not->toBeNull();
    expect(Subscription::query()
        ->where('tenant_id', $user->tenant_id)
        ->where('plan_key', 'pro')
        ->where('status', 'active')
        ->exists())->toBeTrue();
});

it('creates a crypto checkout and activates a subscription after verification', function () {
    Http::fake([
        'https://api.commerce.coinbase.com/charges' => Http::response([
            'data' => [
                'hosted_url' => 'https://commerce.coinbase.test/charge',
                'code' => 'CRYPTOCODE',
            ],
        ]),
        'https://api.commerce.coinbase.com/charges/*' => Http::response([
            'data' => [
                'timeline' => [
                    ['status' => 'NEW', 'time' => now()->subMinute()->toISOString()],
                    ['status' => 'COMPLETED', 'time' => now()->toISOString()],
                ],
            ],
        ]),
    ]);

    $user = User::factory()->create();

    Sanctum::actingAs($user);

    $paymentId = $this->postJson('/api/v1/subscription/checkout', [
        'plan' => 'starter',
        'gateway' => 'crypto',
    ])
        ->assertCreated()
        ->assertJsonPath('data.payment.gateway', 'crypto')
        ->assertJsonPath('data.payment.checkout_url', 'https://commerce.coinbase.test/charge')
        ->json('data.payment.id');

    $this->postJson("/api/v1/payments/{$paymentId}/verify")
        ->assertSuccessful()
        ->assertJsonPath('data.payment.status', 'paid');

    expect(Subscription::query()
        ->where('tenant_id', $user->tenant_id)
        ->where('plan_key', 'starter')
        ->where('status', 'active')
        ->exists())->toBeTrue();
});

it('prevents verifying another tenants payment', function () {
    $user = User::factory()->create();
    $otherUser = User::factory()->create();
    $payment = Payment::query()->create([
        'tenant_id' => $otherUser->tenant_id,
        'user_id' => $otherUser->id,
        'plan_key' => 'starter',
        'gateway' => 'paystack',
        'reference' => 'm2b_paystack_test',
        'amount' => 500,
        'currency' => 'USD',
        'status' => 'pending',
    ]);

    Sanctum::actingAs($user);

    $this->postJson("/api/v1/payments/{$payment->id}/verify")
        ->assertForbidden();
});
