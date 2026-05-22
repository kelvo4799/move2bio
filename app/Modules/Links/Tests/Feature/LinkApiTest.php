<?php

use App\Modules\Auth\Models\User;
use App\Modules\Links\Models\Link;
use App\Modules\Profiles\Models\Profile;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;

uses(RefreshDatabase::class);

it('creates lists updates reorders and deletes tenant links', function () {
    $user = User::factory()->create();

    Sanctum::actingAs($user);

    $first = $this->postJson('/api/v1/links', [
        'title' => 'Website',
        'url' => 'https://example.com',
    ])
        ->assertCreated()
        ->assertJsonPath('message', 'Link created.')
        ->json('data.link');

    $second = $this->postJson('/api/v1/links', [
        'title' => 'Shop',
        'url' => 'https://example.com/shop',
    ])->json('data.link');

    $this->getJson('/api/v1/links')
        ->assertSuccessful()
        ->assertJsonPath('data.links.0.title', 'Website')
        ->assertJsonPath('data.links.1.title', 'Shop');

    $this->patchJson("/api/v1/links/{$first['id']}", [
        'title' => 'Main Website',
        'is_active' => false,
    ])
        ->assertSuccessful()
        ->assertJsonPath('data.link.title', 'Main Website')
        ->assertJsonPath('data.link.is_active', false);

    $this->postJson('/api/v1/links/reorder', [
        'links' => [
            ['id' => $first['id'], 'position' => 2],
            ['id' => $second['id'], 'position' => 1],
        ],
    ])
        ->assertSuccessful()
        ->assertJsonPath('message', 'Links reordered.');

    $this->getJson('/api/v1/links')
        ->assertJsonPath('data.links.0.id', $second['id'])
        ->assertJsonPath('data.links.1.id', $first['id']);

    $this->deleteJson("/api/v1/links/{$first['id']}")
        ->assertSuccessful()
        ->assertJsonPath('message', 'Link deleted.');

    expect(Link::query()->whereKey($first['id'])->exists())->toBeFalse();
});

it('prevents updating links owned by another tenant', function () {
    $user = User::factory()->create();
    $otherUser = User::factory()->create();
    $otherProfile = Profile::query()->create([
        'tenant_id' => $otherUser->tenant_id,
        'slug' => 'other',
        'display_name' => 'Other',
    ]);
    $otherLink = Link::query()->create([
        'profile_id' => $otherProfile->id,
        'title' => 'Other link',
        'url' => 'https://example.com',
    ]);

    Sanctum::actingAs($user);

    $this->patchJson("/api/v1/links/{$otherLink->id}", [
        'title' => 'Nope',
    ])->assertForbidden();
});
