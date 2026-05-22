<?php

namespace App\Modules\Profiles\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Auth\Models\User;
use App\Modules\Profiles\Http\Requests\UpdateProfileRequest;
use App\Modules\Profiles\Models\Profile;
use App\Support\Http\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class ProfileController extends Controller
{
    public function __construct(private ApiResponse $response) {}

    public function show(Request $request): JsonResponse
    {
        return $this->response->success([
            'profile' => $this->payload($this->profileFor($request->user())),
        ]);
    }

    public function update(UpdateProfileRequest $request): JsonResponse
    {
        $profile = $this->profileFor($request->user());
        $profile->update($request->validated());

        return $this->response->success([
            'profile' => $this->payload($profile->refresh()),
        ], 'Profile updated.');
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

    private function payload(Profile $profile): array
    {
        return [
            'id' => $profile->id,
            'slug' => $profile->slug,
            'display_name' => $profile->display_name,
            'bio' => $profile->bio,
            'avatar_url' => $profile->avatar_url,
            'is_active' => $profile->is_active,
        ];
    }
}
