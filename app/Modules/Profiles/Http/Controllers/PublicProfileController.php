<?php

namespace App\Modules\Profiles\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Support\Http\ApiResponse;
use App\Support\PublicProfileCache;
use Illuminate\Http\JsonResponse;

class PublicProfileController extends Controller
{
    public function __construct(
        private ApiResponse $response,
        private PublicProfileCache $cache,
    ) {}

    public function __invoke(string $slug): JsonResponse
    {
        return $this->response->success($this->cache->remember($slug));
    }
}
