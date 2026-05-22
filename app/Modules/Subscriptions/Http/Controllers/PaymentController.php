<?php

namespace App\Modules\Subscriptions\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Auth\Models\User;
use App\Modules\Subscriptions\Actions\VerifyPayment;
use App\Modules\Subscriptions\Models\Payment;
use App\Support\Http\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PaymentController extends Controller
{
    public function __construct(private ApiResponse $response) {}

    public function verify(Request $request, Payment $payment, VerifyPayment $verifyPayment): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        abort_if($payment->tenant_id !== $user->tenant_id, 403);

        $payment = $verifyPayment->execute($payment);

        return $this->response->success([
            'payment' => [
                'id' => $payment->id,
                'reference' => $payment->reference,
                'gateway' => $payment->gateway,
                'status' => $payment->status,
                'amount' => $payment->amount,
                'currency' => $payment->currency,
                'paid_at' => $payment->paid_at?->toISOString(),
                'subscription_id' => $payment->subscription_id,
            ],
        ], 'Payment verified.');
    }
}
