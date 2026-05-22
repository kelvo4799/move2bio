<?php

namespace App\Modules\Profiles\Models;

use App\Modules\Analytics\Models\LinkClick;
use App\Modules\Links\Models\Link;
use App\Modules\Tenants\Models\Tenant;
use App\Support\PublicProfileCache;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable(['tenant_id', 'slug', 'display_name', 'bio', 'avatar_url', 'is_active'])]
class Profile extends Model
{
    use HasFactory;

    public function tenant(): BelongsTo
    {
        return $this->belongsTo(Tenant::class);
    }

    public function links(): HasMany
    {
        return $this->hasMany(Link::class);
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
        static::saved(fn (Profile $profile) => app(PublicProfileCache::class)->forget($profile->slug));
        static::deleted(fn (Profile $profile) => app(PublicProfileCache::class)->forget($profile->slug));
    }
}
