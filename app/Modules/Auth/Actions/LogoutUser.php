<?php

namespace App\Modules\Auth\Actions;

use App\Modules\Auth\Models\User;

class LogoutUser
{
    public function execute(User $user): void
    {
        $user->currentAccessToken()?->delete();
    }
}
