<?php

namespace App\Modules\Analytics\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Analytics\Models\LinkClick;
use App\Modules\Auth\Models\User;
use App\Modules\Profiles\Models\Profile;
use App\Support\Http\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

class AnalyticsController extends Controller
{
    public function __construct(private ApiResponse $response) {}

    public function summary(Request $request): JsonResponse
    {
        $profile = $this->profileFor($request->user());
        $from = now()->subDays(13)->startOfDay();

        $clicks = LinkClick::query()->where('profile_id', $profile->id);

        $daily = (clone $clicks)
            ->where('clicked_at', '>=', $from)
            ->selectRaw($this->dateExpression().' as date, count(*) as clicks')
            ->groupBy('date')
            ->orderBy('date')
            ->pluck('clicks', 'date');

        $links = $profile->links()
            ->leftJoin('link_clicks', 'links.id', '=', 'link_clicks.link_id')
            ->select('links.id', 'links.title', 'links.url', 'links.position')
            ->selectRaw('count(link_clicks.id) as clicks')
            ->groupBy('links.id', 'links.title', 'links.url', 'links.position')
            ->orderByDesc('clicks')
            ->orderBy('links.position')
            ->get()
            ->map(fn ($link) => [
                'id' => $link->id,
                'title' => $link->title,
                'url' => $link->url,
                'clicks' => (int) $link->clicks,
            ])
            ->values()
            ->all();

        $recent = (clone $clicks)
            ->with('link:id,title,url')
            ->latest('clicked_at')
            ->limit(10)
            ->get()
            ->map(fn (LinkClick $click) => [
                'id' => $click->id,
                'link' => [
                    'id' => $click->link?->id,
                    'title' => $click->link?->title,
                    'url' => $click->link?->url,
                ],
                'referrer' => $click->referrer,
                'country_code' => $click->country_code,
                'clicked_at' => $click->clicked_at?->toISOString(),
            ])
            ->all();

        return $this->response->success([
            'total_clicks' => (clone $clicks)->count(),
            'unique_visitors' => (clone $clicks)->whereNotNull('ip_hash')->distinct('ip_hash')->count('ip_hash'),
            'daily' => $this->dailySeries($from, $daily),
            'links' => $links,
            'recent_clicks' => $recent,
        ]);
    }

    private function profileFor(User $user): Profile
    {
        return Profile::query()->firstOrCreate(
            ['tenant_id' => $user->tenant_id],
            [
                'slug' => $user->tenant->slug,
                'display_name' => $user->tenant->name,
            ],
        );
    }

    private function dailySeries(Carbon $from, mixed $daily): array
    {
        return collect(range(0, 13))->map(function (int $offset) use ($from, $daily) {
            $date = $from->copy()->addDays($offset)->toDateString();

            return [
                'date' => $date,
                'clicks' => (int) ($daily[$date] ?? 0),
            ];
        })->all();
    }

    private function dateExpression(): string
    {
        return DB::connection()->getDriverName() === 'sqlite'
            ? "strftime('%Y-%m-%d', clicked_at)"
            : 'date(clicked_at)';
    }
}
