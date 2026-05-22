<?php

use App\Modules\Profiles\Http\Controllers\ProfileController;
use App\Modules\Profiles\Http\Controllers\PublicProfileController;
use Illuminate\Support\Facades\Route;

Route::middleware('api')
    ->prefix('api/v1')
    ->group(function (): void {
        Route::get('p/{slug}', PublicProfileController::class);

        Route::middleware('auth:sanctum')->group(function (): void {
            Route::get('profile', [ProfileController::class, 'show']);
            Route::put('profile', [ProfileController::class, 'update']);
        });
    });
