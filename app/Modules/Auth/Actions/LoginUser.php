<?php

namespace App\Modules\Auth\Actions;

use App\Modules\Auth\Models\User;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class LoginUser
{
    /**
     * @param  array{organization_slug: string, email: string, password: string}  $data
     * @return array{user: User, token: string}
     */
    public function execute(array $data, string $deviceName): array
    {
        $user = User::query()
            ->where('email', $data['email'])
            ->whereRelation('tenant', 'slug', $data['organization_slug'])
            ->first();

        if (! $user || ! Hash::check($data['password'], $user->password)) {
            throw ValidationException::withMessages([
                'email' => ['The provided credentials are incorrect.'],
            ]);
        }

        return [
            'user' => $user->load('tenant'),
            'token' => $user->createToken($deviceName)->plainTextToken,
        ];
    }
}
