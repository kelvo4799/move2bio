<?php

namespace App\Modules\Auth\Actions;

use App\Modules\Auth\Mail\ResetPasswordMail;
use App\Modules\Auth\Models\User;
use App\Modules\Tenants\Models\Tenant;
use App\Support\Mail\MailDispatcher;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class SendPasswordResetLink
{
    public function __construct(private MailDispatcher $mail) {}

    /**
     * @param  array{organization_slug: string, email: string}  $data
     */
    public function execute(array $data): void
    {
        $tenant = Tenant::query()
            ->where('slug', $data['organization_slug'])
            ->firstOrFail();

        $user = User::query()
            ->where('tenant_id', $tenant->id)
            ->where('email', $data['email'])
            ->first();

        if (! $user) {
            return;
        }

        $token = Str::random(64);

        DB::table('password_reset_tokens')->updateOrInsert(
            [
                'tenant_id' => $tenant->id,
                'email' => $user->email,
            ],
            [
                'token' => Hash::make($token),
                'created_at' => now(),
            ],
        );

        $this->mail->to($user->email, new ResetPasswordMail($user, $token));
    }
}
