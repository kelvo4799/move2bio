<?php

use App\Modules\Analytics\Http\Controllers\AnalyticsController;
use App\Modules\Analytics\Http\Controllers\TrackedLinkRedirectController;
use Illuminate\Support\Facades\Route;

Route::middleware('api')
    ->prefix('api/v1')
    ->group(function (): void {
        Route::get('l/{link}', TrackedLinkRedirectController::class);

        Route::middleware('auth:sanctum')->group(function (): void {
            Route::get('analytics/summary', [AnalyticsController::class, 'summary']);
        });
    });
