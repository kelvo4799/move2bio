<?php

namespace App\Modules\Analytics\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Analytics\Actions\RecordLinkClick;
use App\Modules\Links\Models\Link;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class TrackedLinkRedirectController extends Controller
{
    public function __invoke(Request $request, Link $link, RecordLinkClick $recordLinkClick): RedirectResponse
    {
        abort_if(! $link->is_active, 404);
        abort_if(! $link->profile()->where('is_active', true)->exists(), 404);

        $recordLinkClick->execute($link, $request);

        return redirect()->away($link->url);
    }
}
