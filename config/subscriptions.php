<?php

return [
    'plans' => [
        'starter' => [
            'name' => 'Starter',
            'description' => 'For creators starting their bio hub.',
            'amount' => 500,
            'currency' => 'USD',
            'interval' => 'month',
            'features' => [
                'Unlimited profile links',
                'Basic click analytics',
                'Profile customization',
            ],
        ],
        'pro' => [
            'name' => 'Pro',
            'description' => 'For creators and teams growing an audience.',
            'amount' => 1500,
            'currency' => 'USD',
            'interval' => 'month',
            'features' => [
                'Everything in Starter',
                'Advanced analytics',
                'Priority themes',
                'Verified badge support',
            ],
        ],
    ],
];
