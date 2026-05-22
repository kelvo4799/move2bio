<?php

use App\Modules\Analytics\Models\LinkClick;
use App\Modules\Auth\Models\User;
use App\Modules\Links\Models\Link;
use App\Modules\Profiles\Models\Profile;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;

uses(RefreshDatabase::class);

it('tracks a public link click and redirects to the destination', function () {
    $user = User::factory()->create();
    $profile = Profile::query()->create([
        'tenant_id' => $user->tenant_id,
        'slug' => 'ada',
        'display_name' => 'Ada',
    ]);
    $link = Link::query()->create([
        'profile_id' => $profile->id,
        'title' => 'Website',
        'url' => 'https://example.com',
    ]);

    $this->withHeaders([
        'Referer' => 'https://move2bio.test/ada',
        'User-Agent' => 'Feature Test Browser',
        'CF-IPCountry' => 'US',
    ])
        ->get("/api/v1/l/{$link->id}")
        ->assertRedirect('https://example.com');

    $click = LinkClick::query()->first();

    expect($click)->not->toBeNull();
    expect($click->profile_id)->toBe($profile->id);
    expect($click->link_id)->toBe($link->id);
    expect($click->ip_hash)->toBeString()->not->toBeEmpty();
    expect($click->referrer)->toBe('https://move2bio.test/ada');
    expect($click->user_agent)->toBe('Feature Test Browser');
    expect($click->country_code)->toBe('US');
});

it('does not track inactive links', function () {
    $user = User::factory()->create();
    $profile = Profile::query()->create([
        'tenant_id' => $user->tenant_id,
        'slug' => 'ada',
        'display_name' => 'Ada',
    ]);
    $link = Link::query()->create([
        'profile_id' => $profile->id,
        'title' => 'Hidden',
        'url' => 'https://example.com',
        'is_active' => false,
    ]);

    $this->get("/api/v1/l/{$link->id}")
        ->assertNotFound();

    expect(LinkClick::query()->count())->toBe(0);
});

it('returns an authenticated analytics summary for the current tenant only', function () {
    $user = User::factory()->create();
    $profile = Profile::query()->create([
        'tenant_id' => $user->tenant_id,
        'slug' => 'ada',
        'display_name' => 'Ada',
    ]);
    $website = Link::query()->create([
        'profile_id' => $profile->id,
        'title' => 'Website',
        'url' => 'https://example.com',
        'position' => 1,
    ]);
    $shop = Link::query()->create([
        'profile_id' => $profile->id,
        'title' => 'Shop',
        'url' => 'https://example.com/shop',
        'position' => 2,
    ]);

    LinkClick::query()->create([
        'profile_id' => $profile->id,
        'link_id' => $website->id,
        'ip_hash' => 'visitor-one',
        'referrer' => 'https://referrer.test',
        'clicked_at' => now()->subDay(),
    ]);
    LinkClick::query()->create([
        'profile_id' => $profile->id,
        'link_id' => $website->id,
        'ip_hash' => 'visitor-one',
        'clicked_at' => now(),
    ]);
    LinkClick::query()->create([
        'profile_id' => $profile->id,
        'link_id' => $shop->id,
        'ip_hash' => 'visitor-two',
        'clicked_at' => now(),
    ]);

    $otherUser = User::factory()->create();
    $otherProfile = Profile::query()->create([
        'tenant_id' => $otherUser->tenant_id,
        'slug' => 'other',
        'display_name' => 'Other',
    ]);
    $otherLink = Link::query()->create([
        'profile_id' => $otherProfile->id,
        'title' => 'Other',
        'url' => 'https://other.test',
    ]);
    LinkClick::query()->create([
        'profile_id' => $otherProfile->id,
        'link_id' => $otherLink->id,
        'ip_hash' => 'other-visitor',
        'clicked_at' => now(),
    ]);

    Sanctum::actingAs($user);

    $this->getJson('/api/v1/analytics/summary')
        ->assertSuccessful()
        ->assertJsonPath('data.total_clicks', 3)
        ->assertJsonPath('data.unique_visitors', 2)
        ->assertJsonPath('data.links.0.id', $website->id)
        ->assertJsonPath('data.links.0.clicks', 2)
        ->assertJsonPath('data.links.1.id', $shop->id)
        ->assertJsonPath('data.links.1.clicks', 1)
        ->assertJsonCount(14, 'data.daily')
        ->assertJsonCount(3, 'data.recent_clicks');
});
