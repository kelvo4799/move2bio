<?php

namespace App\Modules\Analytics\Actions;

use App\Modules\Analytics\Models\LinkClick;
use App\Modules\Links\Models\Link;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class RecordLinkClick
{
    public function execute(Link $link, Request $request): LinkClick
    {
        return LinkClick::query()->create([
            'profile_id' => $link->profile_id,
            'link_id' => $link->id,
            'ip_hash' => $this->ipHash($request),
            'referrer' => Str::limit((string) $request->headers->get('referer'), 2048, ''),
            'user_agent' => Str::limit((string) $request->userAgent(), 1024, ''),
            'country_code' => $request->headers->get('CF-IPCountry') ?: null,
            'clicked_at' => now(),
        ]);
    }

    private function ipHash(Request $request): ?string
    {
        $ip = $request->ip();

        if (! $ip) {
            return null;
        }

        return hash_hmac('sha256', $ip, (string) config('app.key'));
    }
}
