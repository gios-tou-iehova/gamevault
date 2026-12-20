<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('investment_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('investment_id')->constrained()->cascadeOnDelete();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->decimal('amount_added', 12, 2);        // how much was added this time
            $table->decimal('balance_after', 12, 2);       // new total after the increase
            $table->string('type', 30)->default('balance_increase'); // balance_increase | withdrawal | deposit
            $table->text('message')->nullable();           // admin message / note
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('investment_logs');
    }
};
