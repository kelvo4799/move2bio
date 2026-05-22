<?php

namespace App\Providers;

use App\Modules\Analytics\Providers\AnalyticsServiceProvider;
use App\Modules\Auth\Providers\AuthServiceProvider;
use App\Modules\Links\Providers\LinkServiceProvider;
use App\Modules\Profiles\Providers\ProfileServiceProvider;
use App\Modules\Subscriptions\Providers\SubscriptionServiceProvider;
use App\Modules\Tenants\Providers\TenantServiceProvider;
use Illuminate\Support\ServiceProvider;

class ModuleServiceProvider extends ServiceProvider
{
    /**
     * @var array<int, class-string<ServiceProvider>>
     */
    private array $modules = [
        TenantServiceProvider::class,
        AuthServiceProvider::class,
        ProfileServiceProvider::class,
        LinkServiceProvider::class,
        AnalyticsServiceProvider::class,
        SubscriptionServiceProvider::class,
    ];

    public function register(): void
    {
        foreach ($this->modules as $module) {
            $this->app->register($module);
        }
    }
}
