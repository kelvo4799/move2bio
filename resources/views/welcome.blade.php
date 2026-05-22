<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <meta name="csrf-token" content="{{ csrf_token() }}">

        <title>Move2Bio</title>

        @fonts
        @vite(['resources/css/app.css', 'resources/js/main.jsx'])
    </head>
    <body class="bg-zinc-100 text-zinc-950 antialiased">
        <div id="root"></div>
    </body>
</html>
