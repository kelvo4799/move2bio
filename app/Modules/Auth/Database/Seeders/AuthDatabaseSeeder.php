<?php

namespace App\Modules\Auth\Database\Seeders;

use App\Modules\Auth\Models\User;
use App\Modules\Tenants\Models\Tenant;
use Illuminate\Database\Seeder;

class AuthDatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $tenant = Tenant::query()->first() ?? Tenant::factory()->create([
            'name' => 'Larastart',
            'slug' => 'larastart',
        ]);

        User::factory()->for($tenant)->create([
            'name' => 'Test User',
            'email' => 'test@example.com',
        ]);
    }
}
