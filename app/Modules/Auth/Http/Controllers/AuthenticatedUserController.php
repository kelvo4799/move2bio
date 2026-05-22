<?php

namespace App\Modules\Auth\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Auth\Actions\ChangePassword;
use App\Modules\Auth\Actions\LoginUser;
use App\Modules\Auth\Actions\LogoutAllDevices;
use App\Modules\Auth\Actions\LogoutUser;
use App\Modules\Auth\Actions\RegisterUser;
use App\Modules\Auth\Actions\ResetPassword;
use App\Modules\Auth\Actions\SendPasswordResetLink;
use App\Modules\Auth\Http\Requests\ChangePasswordRequest;
use App\Modules\Auth\Http\Requests\ForgotPasswordRequest;
use App\Modules\Auth\Http\Requests\LoginRequest;
use App\Modules\Auth\Http\Requests\RegisterRequest;
use App\Modules\Auth\Http\Requests\ResetPasswordRequest;
use App\Modules\Auth\Models\User;
use App\Support\Http\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AuthenticatedUserController extends Controller
{
    public function __construct(private ApiResponse $response) {}

    public function register(RegisterRequest $request, RegisterUser $registerUser): JsonResponse
    {
        $result = $registerUser->execute(
            $request->validated(),
            $request->string('device_name')->value() ?: 'api',
        );

        return $this->response->success(
            $this->payload($result['user'], $result['token']),
            'Account created.',
            201,
        );
    }

    public function login(LoginRequest $request, LoginUser $loginUser): JsonResponse
    {
        $result = $loginUser->execute(
            $request->validated(),
            $request->string('device_name')->value() ?: 'api',
        );

        return $this->response->success(
            $this->payload($result['user'], $result['token']),
            'Authenticated.',
        );
    }

    public function forgotPassword(ForgotPasswordRequest $request, SendPasswordResetLink $sendPasswordResetLink): JsonResponse
    {
        $sendPasswordResetLink->execute($request->validated());

        return $this->response->success(message: 'Password reset link sent.');
    }

    public function resetPassword(ResetPasswordRequest $request, ResetPassword $resetPassword): JsonResponse
    {
        $resetPassword->execute($request->validated());

        return $this->response->success(message: 'Password reset.');
    }

    public function me(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        return $this->response->success([
            'user' => $this->userPayload($user->load('tenant')),
        ]);
    }

    public function changePassword(ChangePasswordRequest $request, ChangePassword $changePassword): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $changePassword->execute($user, $request->validated());

        return $this->response->success(message: 'Password updated.');
    }

    public function logout(Request $request, LogoutUser $logoutUser): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $logoutUser->execute($user);

        return $this->response->success(message: 'Logged out.');
    }

    public function logoutAll(Request $request, LogoutAllDevices $logoutAllDevices): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $logoutAllDevices->execute($user);

        return $this->response->success(message: 'Logged out from all devices.');
    }

    /**
     * @return array<string, mixed>
     */
    private function payload(User $user, string $token): array
    {
        return [
            'token' => $token,
            'token_type' => 'Bearer',
            'user' => $this->userPayload($user),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function userPayload(User $user): array
    {
        return [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'tenant' => [
                'id' => $user->tenant->id,
                'name' => $user->tenant->name,
                'slug' => $user->tenant->slug,
            ],
        ];
    }
}
