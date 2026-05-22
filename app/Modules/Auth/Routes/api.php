<?php

use App\Modules\Auth\Http\Controllers\AuthenticatedUserController;
use App\Modules\Auth\Http\Controllers\SocialAuthController;
use Illuminate\Support\Facades\Route;

Route::middleware('api')
    ->prefix('api/v1')
    ->group(function (): void {
        Route::post('auth/register', [AuthenticatedUserController::class, 'register']);
        Route::post('auth/login', [AuthenticatedUserController::class, 'login']);
        Route::post('auth/forgot-password', [AuthenticatedUserController::class, 'forgotPassword']);
        Route::post('auth/reset-password', [AuthenticatedUserController::class, 'resetPassword']);
        Route::get('auth/social/{provider}/redirect', [SocialAuthController::class, 'redirect']);
        Route::get('auth/social/{provider}/callback', [SocialAuthController::class, 'callback']);

        Route::middleware('auth:sanctum')->group(function (): void {
            Route::get('auth/me', [AuthenticatedUserController::class, 'me']);
            Route::put('auth/password', [AuthenticatedUserController::class, 'changePassword']);
            Route::post('auth/logout', [AuthenticatedUserController::class, 'logout']);
            Route::post('auth/logout-all', [AuthenticatedUserController::class, 'logoutAll']);
        });
    });
