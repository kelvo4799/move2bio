<?php

namespace Database\Seeders;

use App\Modules\Auth\Database\Seeders\AuthDatabaseSeeder;
use App\Modules\Tenants\Database\Seeders\TenantDatabaseSeeder;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $this->call([
            TenantDatabaseSeeder::class,
            AuthDatabaseSeeder::class,
        ]);
    }
}
