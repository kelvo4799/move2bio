<?php

use App\Modules\Subscriptions\Http\Controllers\PaymentController;
use App\Modules\Subscriptions\Http\Controllers\SubscriptionController;
use Illuminate\Support\Facades\Route;

Route::middleware(['api', 'auth:sanctum'])
    ->prefix('api/v1')
    ->group(function (): void {
        Route::get('subscription/plans', [SubscriptionController::class, 'plans']);
        Route::get('subscription', [SubscriptionController::class, 'show']);
        Route::post('subscription/checkout', [SubscriptionController::class, 'checkout']);
        Route::post('payments/{payment}/verify', [PaymentController::class, 'verify']);
    });
