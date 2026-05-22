<?php

use App\Modules\Auth\Models\User;
use App\Modules\Links\Models\Link;
use App\Modules\Profiles\Models\Profile;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;

uses(RefreshDatabase::class);

it('returns and updates the authenticated tenant profile', function () {
    $user = User::factory()->create();

    Sanctum::actingAs($user);

    $this->getJson('/api/v1/profile')
        ->assertSuccessful()
        ->assertJsonPath('data.profile.slug', $user->tenant->slug)
        ->assertJsonPath('data.profile.display_name', $user->tenant->name);

    $this->putJson('/api/v1/profile', [
        'slug' => 'ada-studio',
        'display_name' => 'Ada Studio',
        'bio' => 'Links worth your time.',
        'avatar_url' => 'https://example.com/avatar.png',
        'is_active' => true,
    ])
        ->assertSuccessful()
        ->assertJsonPath('message', 'Profile updated.')
        ->assertJsonPath('data.profile.slug', 'ada-studio')
        ->assertJsonPath('data.profile.bio', 'Links worth your time.');
});

it('serves a cached public profile with active ordered links', function () {
    $user = User::factory()->create();
    $profile = Profile::query()->create([
        'tenant_id' => $user->tenant_id,
        'slug' => 'ada',
        'display_name' => 'Ada',
        'bio' => 'Hello world',
    ]);

    Link::query()->create([
        'profile_id' => $profile->id,
        'title' => 'Second',
        'url' => 'https://example.com/second',
        'position' => 2,
    ]);
    Link::query()->create([
        'profile_id' => $profile->id,
        'title' => 'First',
        'url' => 'https://example.com/first',
        'position' => 1,
    ]);
    Link::query()->create([
        'profile_id' => $profile->id,
        'title' => 'Hidden',
        'url' => 'https://example.com/hidden',
        'position' => 0,
        'is_active' => false,
    ]);

    $this->getJson('/api/v1/p/ada')
        ->assertSuccessful()
        ->assertJsonPath('data.profile.display_name', 'Ada')
        ->assertJsonPath('data.links.0.title', 'First')
        ->assertJsonPath('data.links.1.title', 'Second')
        ->assertJsonMissingPath('data.links.2');
});

it('invalidates the public profile cache when links change', function () {
    $user = User::factory()->create();
    $profile = Profile::query()->create([
        'tenant_id' => $user->tenant_id,
        'slug' => 'ada',
        'display_name' => 'Ada',
    ]);
    $link = Link::query()->create([
        'profile_id' => $profile->id,
        'title' => 'Original',
        'url' => 'https://example.com/original',
        'position' => 1,
    ]);

    $this->getJson('/api/v1/p/ada')
        ->assertJsonPath('data.links.0.title', 'Original');

    $link->update(['title' => 'Updated']);

    $this->getJson('/api/v1/p/ada')
        ->assertJsonPath('data.links.0.title', 'Updated');
});
