<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('jobs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('company_id')->constrained()->onDelete('cascade');
            $table->foreignId('category_id')->constrained()->onDelete('cascade');
            $table->string('title');
            $table->string('slug')->unique();
            $table->text('description');
            $table->json('requirements')->nullable();
            $table->json('responsibilities')->nullable();
            $table->string('location');
            $table->enum('employment_type', ['full-time', 'part-time', 'contract', 'remote', 'internship']);
            $table->string('salary_min')->nullable();
            $table->string('salary_max')->nullable();
            $table->string('salary_currency')->default('USD');
            $table->enum('experience_level', ['entry', 'mid', 'senior', 'lead'])->default('mid');
            $table->date('deadline')->nullable();
            $table->enum('status', ['active', 'closed', 'draft'])->default('active');
            $table->integer('views')->default(0);
            $table->json('benefits')->nullable();
            $table->timestamps();
            $table->softDeletes();
            
            $table->index(['status', 'created_at']);
            $table->index('category_id');
            $table->index('company_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('jobs');
    }
};
