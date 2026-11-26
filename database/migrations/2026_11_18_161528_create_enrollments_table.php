<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('enrollments', function (Blueprint $table) {
            $table->increments('enrollment_id');
            $table->integer('tenant_id');
            $table->integer('student_id');
            $table->integer('course_id');
            $table->string('enrollment_status', 20)->default('active');
            // Keep this portable across MySQL versions. Expression defaults
            // such as CURRENT_DATE are not supported by older MySQL releases.
            $table->date('enrollment_date')->nullable();
            $table->timestamp('created_at')->useCurrent();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('enrollments');
    }
};
