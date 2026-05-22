<?php

use Tests\TestCase;

uses(TestCase::class)->in(
    'Feature',
    '../app/Modules/Analytics/Tests/Feature',
    '../app/Modules/Auth/Tests/Feature',
    '../app/Modules/Links/Tests/Feature',
    '../app/Modules/Profiles/Tests/Feature',
    '../app/Modules/Subscriptions/Tests/Feature',
    '../app/Modules/Tenants/Tests/Feature',
);
