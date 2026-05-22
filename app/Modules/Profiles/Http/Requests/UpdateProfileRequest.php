<?php

namespace App\Modules\Profiles\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateProfileRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $profileId = $this->user()?->tenant?->profile?->id;

        return [
            'slug' => ['required', 'string', 'alpha_dash', 'min:3', 'max:50', Rule::unique('profiles', 'slug')->ignore($profileId)],
            'display_name' => ['required', 'string', 'max:80'],
            'bio' => ['nullable', 'string', 'max:240'],
            'avatar_url' => ['nullable', 'url', 'max:2048'],
            'is_active' => ['sometimes', 'boolean'],
        ];
    }
}
