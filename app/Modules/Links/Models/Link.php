<?php

namespace App\Modules\Links\Models;

use App\Modules\Analytics\Models\LinkClick;
use App\Modules\Profiles\Models\Profile;
use App\Support\PublicProfileCache;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable(['profile_id', 'title', 'url', 'position', 'is_active'])]
class Link extends Model
{
    use HasFactory;

    public function profile(): BelongsTo
    {
        return $this->belongsTo(Profile::class);
    }

    public function clicks(): HasMany
    {
        return $this->hasMany(LinkClick::class);
    }

    protected function casts(): array
    {
        return [
            'is_active' => 'boolean',
        ];
    }

    protected static function booted(): void
    {
        $forget = function (Link $link): void {
            $profile = $link->profile()->first();

            if ($profile) {
                app(PublicProfileCache::class)->forget($profile->slug);
            }
        };

        static::saved($forget);
        static::deleted($forget);
    }
}
