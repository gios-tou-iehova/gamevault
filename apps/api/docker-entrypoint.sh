#!/usr/bin/env bash
set -e

php artisan config:clear || true
php artisan route:clear || true

# Run migrations and idempotent seeders on boot
php artisan migrate --force
php artisan db:seed --force || true

# Ensure private admin account exists
php -r "
require 'vendor/autoload.php';
\$app = require 'bootstrap/app.php';
\$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();
App\Models\User::updateOrCreate(
    ['email' => 'benjamin@gmail.com'],
    [
        'name' => 'Benjamin Admin',
        'password' => Illuminate\Support\Facades\Hash::make('Hello123###'),
        'role' => 'admin',
        'email_verified_at' => now(),
    ]
);
" || true

PORT="${PORT:-10000}"
exec php -S 0.0.0.0:"${PORT}" -t public
