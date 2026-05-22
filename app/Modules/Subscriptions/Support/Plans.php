<?php

namespace App\Modules\Subscriptions\Support;

use Illuminate\Support\Collection;
use Illuminate\Validation\ValidationException;

class Plans
{
    public function all(): Collection
    {
        return collect(config('subscriptions.plans', []))
            ->map(fn (array $plan, string $key) => ['key' => $key, ...$plan])
            ->values();
    }

    public function find(string $key): array
    {
        $plan = config("subscriptions.plans.{$key}");

        if (! $plan) {
            throw ValidationException::withMessages([
                'plan' => ['The selected plan is invalid.'],
            ]);
        }

        return ['key' => $key, ...$plan];
    }
}
