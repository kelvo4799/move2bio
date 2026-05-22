<x-mail::message>
# Reset your password

Use the button below to choose a new password for your {{ $user->tenant->name }} workspace.

<x-mail::button :url="$resetUrl">
Reset password
</x-mail::button>

This link expires in {{ config('auth.passwords.users.expire', 60) }} minutes.

Thanks,<br>
{{ config('app.name') }}
</x-mail::message>
