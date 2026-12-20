<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\ProductController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CartController;
use App\Http\Controllers\Api\OrderController;
use App\Http\Controllers\Api\PaymentController;
use App\Http\Controllers\Api\AdminPaymentController;
use App\Http\Controllers\Api\AdminDashboardController;
use App\Http\Controllers\Api\FulfillmentController;
use App\Http\Controllers\Api\DashboardController;

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

Route::get('/health', function () {
    return response()->json([
        'success' => true,
        'message' => 'GameVault API is running!',
    ]);
});

// Product API routes
Route::get('/products', [ProductController::class, 'index']);
Route::get('/products/{slug}', [ProductController::class, 'show']);

// Category API routes
Route::get('/categories', [CategoryController::class, 'index']);
Route::get('/categories/{slug}', [CategoryController::class, 'show']);

// Customer authentication
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);
Route::post('/verify-email', [AuthController::class, 'verifyEmail']);
Route::post('/resend-verification', [AuthController::class, 'resendVerification']);
Route::get('/email-preview/welcome', [AuthController::class, 'previewWelcomeEmail']);

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/verify-credentials', [AuthController::class, 'verifyCredentials']);
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);

    // Authenticated Member Dashboard
    Route::get('/dashboard', [DashboardController::class, 'overview']);
    Route::patch('/dashboard/profile', [DashboardController::class, 'updateProfile']);
    Route::post('/dashboard/password', [DashboardController::class, 'updatePassword']);
    Route::post('/dashboard/notifications/{id}/read', [DashboardController::class, 'markNotificationRead']);
    Route::post('/dashboard/notifications/read-all', [DashboardController::class, 'markAllNotificationsRead']);
    Route::post('/dashboard/wishlist', [DashboardController::class, 'addToWishlist']);
    Route::delete('/dashboard/wishlist/{productId}', [DashboardController::class, 'removeFromWishlist']);
    Route::post('/dashboard/support', [DashboardController::class, 'createTicket']);
    Route::post('/dashboard/driver-messages', [DashboardController::class, 'sendDriverMessage']);

    Route::get('/cart', [CartController::class, 'index']);
    Route::post('/cart', [CartController::class, 'store']);
    Route::patch('/cart/{id}', [CartController::class, 'update']);
    Route::delete('/cart/{id}', [CartController::class, 'destroy']);

    // Checkout and customer orders
    Route::post('/checkout', [OrderController::class, 'checkout']);
    Route::post('/orders/direct', [OrderController::class, 'directPurchase']);
    Route::get('/orders', [OrderController::class, 'index']);
    Route::get('/orders/{orderNumber}', [OrderController::class, 'show']);

    // Customer payment routes (Multi-Crypto Wallets + Strict Gift Card Detection)
    Route::get('/payments/btc-quote', [PaymentController::class, 'btcQuote']);
    Route::get('/payments/crypto-quote', [PaymentController::class, 'cryptoQuote']);
    Route::post('/payments/detect-gift-card', [PaymentController::class, 'detectGiftCard']);
    Route::post('/orders/{orderNumber}/payments/btc', [PaymentController::class, 'submitBtcPayment']);
    Route::post('/orders/{orderNumber}/payments/crypto', [PaymentController::class, 'submitCryptoPayment']);
    Route::post('/orders/{orderNumber}/payments/gift-card', [PaymentController::class, 'submitGiftCardPayment']);
    Route::post('/orders/{orderNumber}/payments/itunes', [PaymentController::class, 'submitItunesPayment']);
    Route::post('/orders/{orderNumber}/payments', [PaymentController::class, 'submitManualPayment']);
    Route::get('/orders/{orderNumber}/payments', [PaymentController::class, 'index']);

    // Administrator payment & full dashboard management
    Route::get('/admin/overview', [AdminDashboardController::class, 'overview']);
    Route::post('/admin/users/{id}/credit', [AdminDashboardController::class, 'creditUser']);
    Route::patch('/admin/users/{id}/role', [AdminDashboardController::class, 'updateUserRole']);
    Route::patch('/admin/orders/{id}/status', [AdminDashboardController::class, 'updateOrderStatus']);
    Route::post('/admin/driver-messages/{id}/approve', [AdminDashboardController::class, 'approveDriverMessage']);
    Route::post('/admin/driver-messages/reply', [AdminDashboardController::class, 'replyDriverMessage']);
    Route::post('/admin/tickets/{id}/reply', [AdminDashboardController::class, 'replyTicket']);
    Route::patch('/admin/products/{id}', [AdminDashboardController::class, 'updateProduct']);

    Route::get('/admin/payments', [AdminPaymentController::class, 'index']);
    Route::post('/admin/payments/{id}/approve', [AdminPaymentController::class, 'approve']);
    Route::post('/admin/payments/{id}/reject', [AdminPaymentController::class, 'reject']);
    Route::get('/admin/payments/{id}/proof', [AdminPaymentController::class, 'proof']);
    Route::get('/admin/payments/{id}/files/{index}', [AdminPaymentController::class, 'viewProofFile']);

    // Fulfillment — delivery status, key reveal, resend email
    Route::get('/orders/{orderNumber}/fulfillment', [FulfillmentController::class, 'status']);
    Route::post('/orders/{orderNumber}/items/{itemId}/reveal', [FulfillmentController::class, 'revealKey']);
    Route::post('/orders/{orderNumber}/items/{itemId}/resend-email', [FulfillmentController::class, 'resendEmail']);
});
