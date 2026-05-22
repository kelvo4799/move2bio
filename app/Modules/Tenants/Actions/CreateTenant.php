<?php

namespace App\Modules\Tenants\Actions;

use App\Modules\Tenants\Models\Tenant;
use Illuminate\Support\Str;

class CreateTenant
{
    public function execute(string $name): Tenant
    {
        return Tenant::create([
            'name' => $name,
            'slug' => $this->uniqueSlug($name),
        ]);
    }

    private function uniqueSlug(string $name): string
    {
        $baseSlug = Str::slug($name);
        $slug = $baseSlug;
        $attempt = 1;

        while (Tenant::query()->where('slug', $slug)->exists()) {
            $slug = "{$baseSlug}-{$attempt}";
            $attempt++;
        }

        return $slug;
    }
}
