<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('course_modules', function (Blueprint $table) {
            $table->id();
            $table->unsignedInteger('course_id')->index();
            $table->string('title', 120);
            $table->text('description')->nullable();
            $table->unsignedInteger('position')->default(1);
            $table->timestamps();

            $table->foreign('course_id')
                ->references('course_id')
                ->on('courses')
                ->cascadeOnDelete();
        });

        Schema::create('lessons', function (Blueprint $table) {
            $table->id();
            $table->foreignId('course_module_id')
                ->constrained('course_modules')
                ->cascadeOnDelete();
            $table->string('title', 160);
            $table->string('lesson_type', 16);
            $table->string('content_url', 2048)->nullable();
            $table->longText('content')->nullable();
            $table->unsignedSmallInteger('duration_minutes')->nullable();
            $table->unsignedInteger('position')->default(1);
            $table->timestamps();
            $table->index(['course_module_id', 'position']);
        });

        Schema::create('lesson_progress', function (Blueprint $table) {
            $table->id();
            $table->integer('student_id');
            $table->foreignId('lesson_id')
                ->constrained('lessons')
                ->cascadeOnDelete();
            $table->timestamp('completed_at')->nullable();
            $table->unsignedInteger('watch_seconds')->default(0);
            $table->timestamps();
            $table->unique(['student_id', 'lesson_id']);
            $table->index('student_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('lesson_progress');
        Schema::dropIfExists('lessons');
        Schema::dropIfExists('course_modules');
    }
};
