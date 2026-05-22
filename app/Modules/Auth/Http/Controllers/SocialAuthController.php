<?php

namespace App\Modules\Auth\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Auth\Models\SocialAccount;
use App\Modules\Auth\Models\User;
use App\Modules\Tenants\Models\Tenant;
use App\Support\Http\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\RedirectResponse as SymfonyRedirectResponse;

class SocialAuthController extends Controller
{
    private const PROVIDERS = ['github', 'google'];

    public function __construct(private ApiResponse $response) {}

    public function redirect(Request $request, string $provider): RedirectResponse|SymfonyRedirectResponse
    {
        $this->ensureProviderIsSupported($provider);
        $request->validate(['organization_slug' => ['required', 'string', 'exists:tenants,slug']]);

        $driver = $this->socialite()->driver($provider)->stateless();

        return $driver->with(['organization_slug' => $request->string('organization_slug')->value()])->redirect();
    }

    public function callback(Request $request, string $provider): JsonResponse
    {
        $this->ensureProviderIsSupported($provider);
        $request->validate(['organization_slug' => ['required', 'string', 'exists:tenants,slug']]);

        $tenant = Tenant::query()
            ->where('slug', $request->string('organization_slug')->value())
            ->firstOrFail();

        $socialUser = $this->socialite()->driver($provider)->stateless()->user();

        $account = SocialAccount::query()
            ->where('provider', $provider)
            ->where('provider_id', $socialUser->getId())
            ->first();

        if ($account) {
            $user = $account->user()->with('tenant')->firstOrFail();
        } else {
            $email = $socialUser->getEmail();

            abort_if(! $email, 422, 'Your social account did not provide an email address.');

            $user = User::query()->firstOrCreate(
                [
                    'tenant_id' => $tenant->id,
                    'email' => $email,
                ],
                [
                    'name' => $socialUser->getName() ?: $socialUser->getNickname() ?: $email,
                    'password' => Str::random(40),
                ],
            );

            $account = $user->socialAccounts()->create([
                'provider' => $provider,
                'provider_id' => $socialUser->getId(),
                'email' => $email,
                'name' => $socialUser->getName(),
                'avatar_url' => $socialUser->getAvatar(),
            ]);
        }

        return $this->response->success([
            'token' => $user->createToken("{$provider}-oauth")->plainTextToken,
            'token_type' => 'Bearer',
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'tenant' => [
                    'id' => $user->tenant->id,
                    'name' => $user->tenant->name,
                    'slug' => $user->tenant->slug,
                ],
                'social_account' => [
                    'provider' => $account->provider,
                    'email' => $account->email,
                ],
            ],
        ], 'Authenticated.');
    }

    private function ensureProviderIsSupported(string $provider): void
    {
        abort_unless(in_array($provider, self::PROVIDERS, true), 404);
    }

    private function socialite(): object
    {
        abort_unless(interface_exists('Laravel\\Socialite\\Contracts\\Factory'), 501, 'Laravel Socialite is not installed.');

        return app('Laravel\\Socialite\\Contracts\\Factory');
    }
}
