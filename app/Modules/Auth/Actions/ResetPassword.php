<?php

namespace App\Modules\Auth\Actions;

use App\Modules\Auth\Models\User;
use App\Modules\Tenants\Models\Tenant;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class ResetPassword
{
    /**
     * @param  array{organization_slug: string, email: string, token: string, password: string}  $data
     */
    public function execute(array $data): void
    {
        $tenant = Tenant::query()
            ->where('slug', $data['organization_slug'])
            ->firstOrFail();

        $record = DB::table('password_reset_tokens')
            ->where('tenant_id', $tenant->id)
            ->where('email', $data['email'])
            ->first();

        if (! $record || ! Hash::check($data['token'], $record->token)) {
            $this->invalidToken();
        }

        if (! $record->created_at || Carbon::parse($record->created_at)->addMinutes($this->expiresIn())->isPast()) {
            $this->invalidToken();
        }

        /** @var User|null $user */
        $user = User::query()
            ->where('tenant_id', $tenant->id)
            ->where('email', $data['email'])
            ->first();

        if (! $user) {
            $this->invalidToken();
        }

        $user->forceFill([
            'password' => $data['password'],
        ])->save();

        $user->tokens()->delete();

        DB::table('password_reset_tokens')
            ->where('tenant_id', $tenant->id)
            ->where('email', $data['email'])
            ->delete();
    }

    private function expiresIn(): int
    {
        return (int) config('auth.passwords.users.expire', 60);
    }

    private function invalidToken(): never
    {
        throw ValidationException::withMessages([
            'token' => ['The password reset token is invalid.'],
        ]);
    }
}
