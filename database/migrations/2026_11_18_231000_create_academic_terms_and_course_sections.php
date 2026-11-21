<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('academic_terms', function (Blueprint $table) {
            $table->id();
            $table->integer('tenant_id')->index();
            $table->string('name', 100);
            $table->date('start_date');
            $table->date('end_date');
            $table->dateTime('registration_opens_at')->nullable();
            $table->dateTime('registration_closes_at')->nullable();
            $table->boolean('is_active')->default(false);
            $table->timestamps();
            $table->unique(['tenant_id', 'name']);
        });

        Schema::create('course_sections', function (Blueprint $table) {
            $table->id();
            $table->integer('tenant_id')->index();
            $table->unsignedInteger('course_id')->index();
            $table->unsignedBigInteger('academic_term_id')->index();
            $table->unsignedInteger('teacher_id')->index();
            $table->string('section_name', 80)->nullable();
            $table->string('delivery_mode', 24)->default('in_person');
            $table->json('schedule_days')->nullable();
            $table->time('start_time')->nullable();
            $table->time('end_time')->nullable();
            $table->string('meeting_url', 2048)->nullable();
            $table->unsignedInteger('max_capacity')->nullable();
            $table->timestamps();
        });

        Schema::create('course_prerequisites', function (Blueprint $table) {
            $table->unsignedInteger('course_id');
            $table->unsignedInteger('prerequisite_course_id');
            $table->primary(['course_id', 'prerequisite_course_id']);
        });

        Schema::table('students', function (Blueprint $table) {
            $table->foreignId('user_id')
                ->nullable()
                ->unique()
                ->constrained('users')
                ->nullOnDelete();
        });

        Schema::table('enrollments', function (Blueprint $table) {
            $table->unsignedBigInteger('course_section_id')->nullable()->index();
            $table->unique(['student_id', 'course_section_id']);
        });

        DB::table('enrollments')
            ->where('enrollment_status', 'active')
            ->update(['enrollment_status' => 'enrolled']);
    }

    public function down(): void
    {
        Schema::table('enrollments', function (Blueprint $table) {
            $table->dropUnique(['student_id', 'course_section_id']);
            $table->dropIndex(['course_section_id']);
            $table->dropColumn('course_section_id');
        });

        Schema::table('students', function (Blueprint $table) {
            $table->dropForeign(['user_id']);
            $table->dropUnique(['user_id']);
            $table->dropColumn('user_id');
        });

        Schema::dropIfExists('course_prerequisites');
        Schema::dropIfExists('course_sections');
        Schema::dropIfExists('academic_terms');
    }
};
