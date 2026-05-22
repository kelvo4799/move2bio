<?php

namespace App\Support;

use App\Modules\Profiles\Models\Profile;
use Illuminate\Support\Facades\Cache;

class PublicProfileCache
{
    public function remember(string $slug): array
    {
        return Cache::remember($this->key($slug), now()->addMinutes(10), function () use ($slug): array {
            $profile = Profile::query()
                ->where('slug', $slug)
                ->where('is_active', true)
                ->with(['links' => fn ($query) => $query
                    ->where('is_active', true)
                    ->orderBy('position')
                    ->orderBy('id')])
                ->firstOrFail();

            return [
                'profile' => [
                    'slug' => $profile->slug,
                    'display_name' => $profile->display_name,
                    'bio' => $profile->bio,
                    'avatar_url' => $profile->avatar_url,
                ],
                'links' => $profile->links->map(fn ($link) => [
                    'id' => $link->id,
                    'title' => $link->title,
                    'url' => $link->url,
                    'position' => $link->position,
                ])->values()->all(),
            ];
        });
    }

    public function forget(string $slug): void
    {
        Cache::forget($this->key($slug));
    }

    private function key(string $slug): string
    {
        return "public-profile:{$slug}";
    }
}
