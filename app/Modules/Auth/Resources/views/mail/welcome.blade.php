<x-mail::message>
# Welcome, {{ $user->name }}

Your Move2Bio workspace for {{ $user->tenant->name }} is ready.

Thanks,<br>
{{ config('app.name') }}
</x-mail::message>
