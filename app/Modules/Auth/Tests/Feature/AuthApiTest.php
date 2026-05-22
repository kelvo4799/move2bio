<?php

use App\Modules\Auth\Mail\ResetPasswordMail;
use App\Modules\Auth\Mail\WelcomeUserMail;
use App\Modules\Auth\Models\User;
use App\Modules\Tenants\Models\Tenant;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Laravel\Sanctum\Sanctum;

uses(RefreshDatabase::class);

it('registers a tenant owner and returns a sanctum token', function () {
    Mail::fake();

    $response = $this->postJson('/api/v1/auth/register', [
        'organization_name' => 'Acme Studio',
        'name' => 'Ada Lovelace',
        'email' => 'ada@example.com',
        'password' => 'password',
        'password_confirmation' => 'password',
        'device_name' => 'test-client',
    ]);

    $response
        ->assertCreated()
        ->assertJsonPath('message', 'Account created.')
        ->assertJsonPath('data.token_type', 'Bearer')
        ->assertJsonPath('data.user.email', 'ada@example.com')
        ->assertJsonPath('data.user.tenant.name', 'Acme Studio');

    expect($response->json('data.token'))->toBeString()->not->toBeEmpty();
    expect(Tenant::query()->where('slug', 'acme-studio')->exists())->toBeTrue();
    expect(User::query()->where('email', 'ada@example.com')->exists())->toBeTrue();
    Mail::assertQueued(WelcomeUserMail::class);
});

it('logs in with valid credentials', function () {
    $user = User::factory()->create([
        'email' => 'ada@example.com',
        'password' => 'password',
    ]);

    $response = $this->postJson('/api/v1/auth/login', [
        'organization_slug' => $user->tenant->slug,
        'email' => 'ada@example.com',
        'password' => 'password',
    ]);

    $response
        ->assertSuccessful()
        ->assertJsonPath('message', 'Authenticated.')
        ->assertJsonPath('data.user.tenant.id', $user->tenant_id);

    expect($response->json('data.token'))->toBeString()->not->toBeEmpty();
});

it('rejects invalid login credentials', function () {
    $user = User::factory()->create([
        'email' => 'ada@example.com',
        'password' => 'password',
    ]);

    $this->postJson('/api/v1/auth/login', [
        'organization_slug' => $user->tenant->slug,
        'email' => 'ada@example.com',
        'password' => 'wrong-password',
    ])->assertUnprocessable();
});

it('sends a tenant-scoped password reset link', function () {
    Mail::fake();

    $user = User::factory()->create([
        'email' => 'ada@example.com',
    ]);

    $response = $this->postJson('/api/v1/auth/forgot-password', [
        'organization_slug' => $user->tenant->slug,
        'email' => 'ada@example.com',
    ]);

    $response
        ->assertSuccessful()
        ->assertJsonPath('message', 'Password reset link sent.');

    expect(DB::table('password_reset_tokens')
        ->where('tenant_id', $user->tenant_id)
        ->where('email', 'ada@example.com')
        ->exists())->toBeTrue();

    Mail::assertQueued(ResetPasswordMail::class, function (ResetPasswordMail $mail) use ($user) {
        return $mail->user->is($user)
            && str_contains($mail->resetUrl, 'organization='.$user->tenant->slug)
            && str_contains($mail->resetUrl, 'email=ada%40example.com');
    });
});

it('does not leak whether an email exists during password reset requests', function () {
    Mail::fake();

    $tenant = Tenant::factory()->create();

    $this->postJson('/api/v1/auth/forgot-password', [
        'organization_slug' => $tenant->slug,
        'email' => 'missing@example.com',
    ])
        ->assertSuccessful()
        ->assertJsonPath('message', 'Password reset link sent.');

    Mail::assertNothingQueued();
});

it('resets a password with a valid tenant-scoped token', function () {
    $user = User::factory()->create([
        'email' => 'ada@example.com',
        'password' => 'old-password',
    ]);

    $token = 'reset-token';

    DB::table('password_reset_tokens')->insert([
        'tenant_id' => $user->tenant_id,
        'email' => 'ada@example.com',
        'token' => Hash::make($token),
        'created_at' => now(),
    ]);

    $response = $this->postJson('/api/v1/auth/reset-password', [
        'organization_slug' => $user->tenant->slug,
        'email' => 'ada@example.com',
        'token' => $token,
        'password' => 'new-password',
        'password_confirmation' => 'new-password',
    ]);

    $response
        ->assertSuccessful()
        ->assertJsonPath('message', 'Password reset.');

    expect(Hash::check('new-password', $user->refresh()->password))->toBeTrue();
    expect(DB::table('password_reset_tokens')->where('email', 'ada@example.com')->exists())->toBeFalse();
});

it('rejects invalid password reset tokens', function () {
    $user = User::factory()->create([
        'email' => 'ada@example.com',
    ]);

    DB::table('password_reset_tokens')->insert([
        'tenant_id' => $user->tenant_id,
        'email' => 'ada@example.com',
        'token' => Hash::make('reset-token'),
        'created_at' => now(),
    ]);

    $this->postJson('/api/v1/auth/reset-password', [
        'organization_slug' => $user->tenant->slug,
        'email' => 'ada@example.com',
        'token' => 'wrong-token',
        'password' => 'new-password',
        'password_confirmation' => 'new-password',
    ])->assertUnprocessable();
});

it('returns the authenticated user profile', function () {
    $user = User::factory()->create();

    Sanctum::actingAs($user);

    $this->getJson('/api/v1/auth/me')
        ->assertSuccessful()
        ->assertJsonPath('data.user.id', $user->id)
        ->assertJsonPath('data.user.tenant.id', $user->tenant_id);
});

it('changes the authenticated user password and revokes tokens', function () {
    $user = User::factory()->create([
        'password' => 'old-password',
    ]);

    $token = $user->createToken('test-client');
    $user->createToken('mobile-client');

    $this->withToken($token->plainTextToken)
        ->putJson('/api/v1/auth/password', [
            'current_password' => 'old-password',
            'password' => 'new-password',
            'password_confirmation' => 'new-password',
        ])
        ->assertSuccessful()
        ->assertJsonPath('message', 'Password updated.');

    expect(Hash::check('new-password', $user->refresh()->password))->toBeTrue();
    expect($user->tokens()->count())->toBe(0);
});

it('rejects password changes with an invalid current password', function () {
    $user = User::factory()->create([
        'password' => 'old-password',
    ]);

    Sanctum::actingAs($user);

    $this->putJson('/api/v1/auth/password', [
        'current_password' => 'wrong-password',
        'password' => 'new-password',
        'password_confirmation' => 'new-password',
    ])->assertUnprocessable();
});

it('logs out the current token', function () {
    $user = User::factory()->create();
    $token = $user->createToken('test-client');

    $this->withToken($token->plainTextToken)
        ->postJson('/api/v1/auth/logout')
        ->assertSuccessful()
        ->assertJsonPath('message', 'Logged out.');

    expect($user->tokens()->count())->toBe(0);
});

it('logs out all devices', function () {
    $user = User::factory()->create();
    $token = $user->createToken('test-client');
    $user->createToken('mobile-client');

    $this->withToken($token->plainTextToken)
        ->postJson('/api/v1/auth/logout-all')
        ->assertSuccessful()
        ->assertJsonPath('message', 'Logged out from all devices.');

    expect($user->tokens()->count())->toBe(0);
});
