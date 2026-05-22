<?php

namespace App\Modules\Subscriptions\Support;

use App\Modules\Subscriptions\Models\Payment;

interface PaymentGateway
{
    public function initialize(Payment $payment): array;

    public function verify(Payment $payment): array;
}
