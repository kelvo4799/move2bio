<?php

namespace App\Modules\Links\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Auth\Models\User;
use App\Modules\Links\Http\Requests\ReorderLinksRequest;
use App\Modules\Links\Http\Requests\StoreLinkRequest;
use App\Modules\Links\Http\Requests\UpdateLinkRequest;
use App\Modules\Links\Models\Link;
use App\Modules\Profiles\Models\Profile;
use App\Support\Http\ApiResponse;
use App\Support\PublicProfileCache;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class LinkController extends Controller
{
    public function __construct(private ApiResponse $response) {}

    public function index(Request $request): JsonResponse
    {
        $links = $this->profileFor($request->user())->links()
            ->orderBy('position')
            ->orderBy('id')
            ->get()
            ->map(fn (Link $link) => $this->payload($link))
            ->values();

        return $this->response->success(['links' => $links->all()]);
    }

    public function store(StoreLinkRequest $request): JsonResponse
    {
        $profile = $this->profileFor($request->user());
        $data = $request->validated();

        $link = $profile->links()->create([
            ...$data,
            'position' => $data['position'] ?? $this->nextPosition($profile),
            'is_active' => $data['is_active'] ?? true,
        ]);

        return $this->response->success(['link' => $this->payload($link)], 'Link created.', 201);
    }

    public function update(UpdateLinkRequest $request, Link $link): JsonResponse
    {
        $this->authorizeLink($request->user(), $link);

        $link->update($request->validated());

        return $this->response->success(['link' => $this->payload($link->refresh())], 'Link updated.');
    }

    public function destroy(Request $request, Link $link): JsonResponse
    {
        $this->authorizeLink($request->user(), $link);
        $link->delete();

        return $this->response->success(message: 'Link deleted.');
    }

    public function reorder(ReorderLinksRequest $request, PublicProfileCache $cache): JsonResponse
    {
        $profile = $this->profileFor($request->user());
        $ids = collect($request->validated('links'))->pluck('id');

        $ownedCount = $profile->links()->whereIn('id', $ids)->count();

        abort_if($ownedCount !== $ids->count(), 403);

        DB::transaction(function () use ($request): void {
            foreach ($request->validated('links') as $item) {
                Link::query()->whereKey($item['id'])->update(['position' => $item['position']]);
            }
        });

        $cache->forget($profile->slug);

        return $this->response->success(message: 'Links reordered.');
    }

    private function profileFor(User $user): Profile
    {
        return Profile::query()->firstOrCreate(
            ['tenant_id' => $user->tenant_id],
            [
                'slug' => $this->uniqueSlug($user->tenant->slug),
                'display_name' => $user->tenant->name,
            ],
        );
    }

    private function uniqueSlug(string $seed): string
    {
        $baseSlug = Str::slug($seed) ?: Str::random(8);
        $slug = $baseSlug;
        $attempt = 1;

        while (Profile::query()->where('slug', $slug)->exists()) {
            $slug = "{$baseSlug}-{$attempt}";
            $attempt++;
        }

        return $slug;
    }

    private function nextPosition(Profile $profile): int
    {
        return ((int) $profile->links()->max('position')) + 1;
    }

    private function authorizeLink(User $user, Link $link): void
    {
        abort_if($link->profile()->where('tenant_id', $user->tenant_id)->doesntExist(), 403);
    }

    private function payload(Link $link): array
    {
        return [
            'id' => $link->id,
            'title' => $link->title,
            'url' => $link->url,
            'position' => $link->position,
            'is_active' => $link->is_active,
        ];
    }
}
