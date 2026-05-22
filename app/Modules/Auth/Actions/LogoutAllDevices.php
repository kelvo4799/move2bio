<?php

namespace App\Modules\Auth\Actions;

use App\Modules\Auth\Models\User;

class LogoutAllDevices
{
    public function execute(User $user): void
    {
        $user->tokens()->delete();
    }
}
