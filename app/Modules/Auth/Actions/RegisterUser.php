<?php

namespace App\Modules\Auth\Actions;

use App\Modules\Auth\Mail\WelcomeUserMail;
use App\Modules\Auth\Models\User;
use App\Modules\Tenants\Actions\CreateTenant;
use App\Support\Mail\MailDispatcher;
use Illuminate\Support\Facades\DB;

class RegisterUser
{
    public function __construct(
        private CreateTenant $createTenant,
        private MailDispatcher $mail,
    ) {}

    /**
     * @param  array{organization_name: string, name: string, email: string, password: string}  $data
     * @return array{user: User, token: string}
     */
    public function execute(array $data, string $deviceName): array
    {
        return DB::transaction(function () use ($data, $deviceName): array {
            $tenant = $this->createTenant->execute($data['organization_name']);

            $user = User::create([
                'tenant_id' => $tenant->id,
                'name' => $data['name'],
                'email' => $data['email'],
                'password' => $data['password'],
            ]);

            $this->mail->to($user->email, new WelcomeUserMail($user));

            return [
                'user' => $user->load('tenant'),
                'token' => $user->createToken($deviceName)->plainTextToken,
            ];
        });
    }
}
