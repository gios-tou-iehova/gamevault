<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Mail\WelcomeVerificationMail;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    // POST /api/register
    public function register(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'country' => ['required', 'string', 'max:120'],
            'city' => ['required', 'string', 'max:120'],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
        ]);

        $rawVerificationToken = Str::random(64);

        $user = User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'country' => $validated['country'],
            'city' => $validated['city'],
            'password' => Hash::make($validated['password']),
            'email_verification_token' => hash('sha256', $rawVerificationToken),
            'email_verification_sent_at' => now(),
            'email_verified_at' => null,
        ]);

        $mailSent = $this->sendVerificationEmail($user, $rawVerificationToken);
        $token = $user->createToken('gamevault-api')->plainTextToken;

        $payload = [
            'success' => true,
            'requires_verification' => true,
            'mail_sent' => $mailSent,
            'message' => 'Details verified. You have been registered on GameVault — please verify your email to activate full membership.',
            'user' => $user->fresh(),
            'token' => $token,
        ];

        if (config('mail.default') === 'log' && app()->environment('local')) {
            $frontendUrl = rtrim(env('FRONTEND_URL', 'http://localhost:3000'), '/');
            $payload['dev_verify_url'] = $frontendUrl . '/verify-email?token=' . urlencode($rawVerificationToken) . '&email=' . urlencode($user->email);
            $payload['dev_email_preview_url'] = url('/api/email-preview/welcome?email=' . urlencode($user->email) . '&token=' . urlencode($rawVerificationToken));
        }

        return response()->json($payload, 201);
    }

    // POST /api/verify-email
    public function verifyEmail(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'email' => ['required', 'email'],
            'token' => ['required', 'string'],
        ]);

        $user = User::where('email', $validated['email'])->first();

        if (!$user) {
            return response()->json([
                'success' => false,
                'message' => 'No GameVault account found for that email address.',
            ], 404);
        }

        if ($user->email_verified_at) {
            $token = $user->createToken('gamevault-api')->plainTextToken;

            return response()->json([
                'success' => true,
                'message' => 'Your email is already verified. Welcome to GameVault!',
                'user' => $user,
                'token' => $token,
            ]);
        }

        $expectedHash = $user->email_verification_token ?? '';
        $providedHash = hash('sha256', $validated['token']);

        if (!$expectedHash || !hash_equals($expectedHash, $providedHash)) {
            return response()->json([
                'success' => false,
                'message' => 'Invalid or expired verification link. Please request a new verification email.',
            ], 422);
        }

        $user->forceFill([
            'email_verified_at' => now(),
            'email_verification_token' => null,
        ])->save();

        $authToken = $user->createToken('gamevault-api')->plainTextToken;

        return response()->json([
            'success' => true,
            'message' => 'Email verified! You are now an official GameVault Member.',
            'user' => $user->fresh(),
            'token' => $authToken,
        ]);
    }

    // POST /api/resend-verification
    public function resendVerification(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'email' => ['required', 'email'],
        ]);

        $user = User::where('email', $validated['email'])->first();

        if (!$user) {
            return response()->json([
                'success' => false,
                'message' => 'Account not found.',
            ], 404);
        }

        if ($user->email_verified_at) {
            return response()->json([
                'success' => true,
                'already_verified' => true,
                'message' => 'This account is already verified.',
                'user' => $user,
            ]);
        }

        $rawVerificationToken = Str::random(64);
        $user->forceFill([
            'email_verification_token' => hash('sha256', $rawVerificationToken),
            'email_verification_sent_at' => now(),
        ])->save();

        $mailSent = $this->sendVerificationEmail($user, $rawVerificationToken);

        $payload = [
            'success' => true,
            'mail_sent' => $mailSent,
            'message' => 'A fresh GameVault welcome & verification email has been dispatched.',
        ];

        if (config('mail.default') === 'log' && app()->environment('local')) {
            $frontendUrl = rtrim(env('FRONTEND_URL', 'http://localhost:3000'), '/');
            $payload['dev_verify_url'] = $frontendUrl . '/verify-email?token=' . urlencode($rawVerificationToken) . '&email=' . urlencode($user->email);
            $payload['dev_email_preview_url'] = url('/api/email-preview/welcome?email=' . urlencode($user->email) . '&token=' . urlencode($rawVerificationToken));
        }

        return response()->json($payload);
    }

    // GET /api/email-preview/welcome (local dev preview when MAIL_MAILER=log)
    public function previewWelcomeEmail(Request $request): Response
    {
        abort_unless(app()->environment('local'), 404);

        $email = (string) $request->query('email', '');
        $token = (string) $request->query('token', 'preview-token');
        $user = $email ? User::where('email', $email)->first() : User::latest('id')->first();

        if (!$user) {
            $user = new User([
                'name' => 'Operative',
                'email' => 'member@gamevault.gg',
                'country' => 'United States',
                'city' => 'New York',
            ]);
            $user->id = 1;
        }

        $mailable = new WelcomeVerificationMail($user, $token);

        return response($mailable->render(), 200, ['Content-Type' => 'text/html; charset=UTF-8']);
    }

    private function sendVerificationEmail(User $user, string $rawToken): bool
    {
        try {
            Mail::to($user->email)->send(new WelcomeVerificationMail($user, $rawToken));
            return true;
        } catch (\Throwable $e) {
            Log::error('WelcomeVerificationMail failed', [
                'email' => $user->email,
                'error' => $e->getMessage(),
            ]);
            return false;
        }
    }

    // POST /api/login
    public function login(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);

        $user = User::where('email', $validated['email'])->first();

        if (!$user || !Hash::check($validated['password'], $user->password)) {
            throw ValidationException::withMessages([
                'email' => ['The email or password is incorrect.'],
            ]);
        }

        $token = $user->createToken('gamevault-api')->plainTextToken;

        return response()->json([
            'success' => true,
            'message' => 'Login successful.',
            'user' => $user,
            'token' => $token,
        ]);
    }

    // POST /api/verify-credentials (re-auth for Dashboard entry & Logout)
    public function verifyCredentials(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);

        $user = $request->user();

        if (
            !$user ||
            strtolower(trim($validated['email'])) !== strtolower(trim($user->email)) ||
            !Hash::check($validated['password'], $user->password)
        ) {
            return response()->json([
                'success' => false,
                'message' => 'Email or password does not match your active account.',
            ], 422);
        }

        return response()->json([
            'success' => true,
            'message' => 'Credentials verified.',
        ]);
    }

    // POST /api/logout
    public function logout(Request $request): JsonResponse
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json([
            'success' => true,
            'message' => 'Logged out successfully.',
        ]);
    }

    // GET /api/me
    public function me(Request $request): JsonResponse
    {
        return response()->json([
            'success' => true,
            'user' => $request->user(),
        ]);
    }
}
