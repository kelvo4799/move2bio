<?php

namespace App\Modules\Tenants\Database\Seeders;

use App\Modules\Tenants\Models\Tenant;
use Illuminate\Database\Seeder;

class TenantDatabaseSeeder extends Seeder
{
    public function run(): void
    {
        Tenant::factory()->create([
            'name' => 'Larastart',
            'slug' => 'larastart',
        ]);
    }
}
