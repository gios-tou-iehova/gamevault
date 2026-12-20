<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('investments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->decimal('principal', 12, 2);          // amount the user deposited
            $table->decimal('current_balance', 12, 2);    // grows as admin increases it
            $table->decimal('target_amount', 12, 2);      // amount user wants to withdraw at
            $table->string('currency', 10)->default('USD');
            $table->string('status', 30)->default('active'); // active | completed | withdrawn | cancelled
            $table->timestamp('started_at')->useCurrent();
            $table->timestamp('matures_at')->nullable();   // 7 days from start
            $table->timestamp('withdrawn_at')->nullable();
            $table->text('notes')->nullable();             // admin notes
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('investments');
    }
};
