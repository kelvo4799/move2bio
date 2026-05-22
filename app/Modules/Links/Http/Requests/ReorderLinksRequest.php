<?php

namespace App\Modules\Links\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class ReorderLinksRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'links' => ['required', 'array', 'min:1'],
            'links.*.id' => ['required', 'integer'],
            'links.*.position' => ['required', 'integer', 'min:0'],
        ];
    }
}
