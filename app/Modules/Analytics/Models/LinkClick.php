<?php

namespace App\Modules\Analytics\Models;

use App\Modules\Links\Models\Link;
use App\Modules\Profiles\Models\Profile;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable(['profile_id', 'link_id', 'ip_hash', 'referrer', 'user_agent', 'country_code', 'clicked_at'])]
class LinkClick extends Model
{
    public function link(): BelongsTo
    {
        return $this->belongsTo(Link::class);
    }

    public function profile(): BelongsTo
    {
        return $this->belongsTo(Profile::class);
    }

    protected function casts(): array
    {
        return [
            'clicked_at' => 'datetime',
        ];
    }
}
