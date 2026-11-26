<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('students', function (Blueprint $table) {
            $table->string('preferred_name', 80)->nullable()->after('last_name');
            $table->string('phone', 40)->nullable()->after('preferred_name');
            $table->string('address_line_1', 160)->nullable();
            $table->string('address_line_2', 160)->nullable();
            $table->string('city', 80)->nullable();
            $table->string('state_province', 80)->nullable();
            $table->string('postal_code', 20)->nullable();
            $table->string('country', 80)->nullable();
            $table->string('emergency_contact_name', 120)->nullable();
            $table->string('emergency_contact_relationship', 60)->nullable();
            $table->string('emergency_contact_phone', 40)->nullable();
        });

        Schema::create('student_holds', function (Blueprint $table) {
            $table->id();
            $table->integer('tenant_id')->index();
            $table->unsignedInteger('student_id');
            $table->string('type', 40);
            $table->string('title', 160);
            $table->text('details')->nullable();
            $table->string('severity', 20)->default('warning');
            $table->text('resolution_steps')->nullable();
            $table->date('due_at')->nullable();
            $table->timestamp('resolved_at')->nullable();
            $table->timestamps();
            $table->unique(['id', 'tenant_id']);
            $table->index(['tenant_id', 'student_id', 'resolved_at'], 'holds_tenant_student_open_idx');
            $table->foreign(['student_id', 'tenant_id'])
                ->references(['student_id', 'tenant_id'])->on('students')->cascadeOnDelete();
        });

        Schema::create('student_document_requests', function (Blueprint $table) {
            $table->id();
            $table->integer('tenant_id')->index();
            $table->unsignedInteger('student_id');
            $table->string('document_type', 80);
            $table->string('purpose', 160)->nullable();
            $table->string('status', 24)->default('requested');
            $table->text('notes')->nullable();
            $table->timestamp('requested_at');
            $table->timestamp('fulfilled_at')->nullable();
            $table->timestamps();
            $table->unique(['id', 'tenant_id']);
            $table->index(['tenant_id', 'student_id', 'requested_at'], 'doc_reqs_tenant_student_date_idx');
            $table->foreign(['student_id', 'tenant_id'])
                ->references(['student_id', 'tenant_id'])->on('students')->cascadeOnDelete();
        });

        Schema::create('student_financial_awards', function (Blueprint $table) {
            $table->id();
            $table->integer('tenant_id')->index();
            $table->unsignedInteger('student_id');
            $table->string('award_type', 40);
            $table->string('title', 160);
            $table->string('status', 24)->default('pending');
            $table->unsignedBigInteger('amount_cents')->default(0);
            $table->text('requirements')->nullable();
            $table->date('awarded_at')->nullable();
            $table->date('disbursed_at')->nullable();
            $table->timestamps();
            $table->unique(['id', 'tenant_id']);
            $table->index(['tenant_id', 'student_id', 'status'], 'awards_tenant_student_status_idx');
            $table->foreign(['student_id', 'tenant_id'])
                ->references(['student_id', 'tenant_id'])->on('students')->cascadeOnDelete();
        });

        Schema::create('student_payment_plans', function (Blueprint $table) {
            $table->id();
            $table->integer('tenant_id')->index();
            $table->unsignedInteger('student_id');
            $table->string('title', 160);
            $table->string('status', 24)->default('active');
            $table->unsignedBigInteger('total_cents');
            $table->unsignedBigInteger('installment_cents');
            $table->unsignedTinyInteger('installments_count');
            $table->unsignedTinyInteger('paid_installments')->default(0);
            $table->date('starts_at')->nullable();
            $table->date('next_due_at')->nullable();
            $table->timestamps();
            $table->unique(['id', 'tenant_id']);
            $table->index(['tenant_id', 'student_id', 'status'], 'plans_tenant_student_status_idx');
            $table->foreign(['student_id', 'tenant_id'])
                ->references(['student_id', 'tenant_id'])->on('students')->cascadeOnDelete();
        });

        Schema::create('student_advising_requests', function (Blueprint $table) {
            $table->id();
            $table->integer('tenant_id')->index();
            $table->unsignedInteger('student_id');
            $table->unsignedInteger('advisor_teacher_id')->nullable();
            $table->string('topic', 160);
            $table->text('message');
            $table->timestamp('preferred_at')->nullable();
            $table->timestamp('scheduled_at')->nullable();
            $table->string('status', 24)->default('requested');
            $table->text('notes')->nullable();
            $table->timestamps();
            $table->unique(['id', 'tenant_id']);
            $table->index(['tenant_id', 'student_id', 'status'], 'advising_tenant_student_status_idx');
            $table->foreign(['student_id', 'tenant_id'])
                ->references(['student_id', 'tenant_id'])->on('students')->cascadeOnDelete();
            $table->foreign('advisor_teacher_id')
                ->references('teacher_id')->on('teachers')->nullOnDelete();
        });

        Schema::create('student_support_requests', function (Blueprint $table) {
            $table->id();
            $table->integer('tenant_id')->index();
            $table->unsignedInteger('student_id');
            $table->string('category', 40);
            $table->string('subject', 160);
            $table->text('details');
            $table->string('status', 24)->default('open');
            $table->text('response')->nullable();
            $table->timestamps();
            $table->unique(['id', 'tenant_id']);
            $table->index(['tenant_id', 'student_id', 'status'], 'support_tenant_student_status_idx');
            $table->foreign(['student_id', 'tenant_id'])
                ->references(['student_id', 'tenant_id'])->on('students')->cascadeOnDelete();
        });

        Schema::create('student_attendance', function (Blueprint $table) {
            $table->id();
            $table->integer('tenant_id')->index();
            $table->unsignedInteger('student_id');
            $table->unsignedBigInteger('course_section_id');
            $table->date('recorded_on');
            $table->string('status', 20);
            $table->unsignedSmallInteger('minutes_late')->nullable();
            $table->text('notes')->nullable();
            $table->timestamps();
            $table->unique(['id', 'tenant_id']);
            $table->unique(['student_id', 'course_section_id', 'recorded_on'], 'attendance_student_section_date_unique');
            $table->index(['tenant_id', 'student_id', 'recorded_on'], 'attendance_tenant_student_date_idx');
            $table->foreign(['student_id', 'tenant_id'])
                ->references(['student_id', 'tenant_id'])->on('students')->cascadeOnDelete();
            $table->foreign(['course_section_id', 'tenant_id'])
                ->references(['id', 'tenant_id'])->on('course_sections')->cascadeOnDelete();
        });

        Schema::create('student_messages', function (Blueprint $table) {
            $table->id();
            $table->integer('tenant_id')->index();
            $table->unsignedInteger('student_id');
            $table->unsignedBigInteger('created_by');
            $table->string('title', 160);
            $table->text('body');
            $table->timestamp('published_at')->nullable();
            $table->timestamp('read_at')->nullable();
            $table->timestamps();
            $table->unique(['id', 'tenant_id']);
            $table->index(['tenant_id', 'student_id', 'published_at'], 'messages_tenant_student_published_idx');
            $table->foreign(['student_id', 'tenant_id'])
                ->references(['student_id', 'tenant_id'])->on('students')->cascadeOnDelete();
            $table->foreign(['created_by', 'tenant_id'])
                ->references(['id', 'tenant_id'])->on('users')->restrictOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('student_messages');
        Schema::dropIfExists('student_attendance');
        Schema::dropIfExists('student_support_requests');
        Schema::dropIfExists('student_advising_requests');
        Schema::dropIfExists('student_payment_plans');
        Schema::dropIfExists('student_financial_awards');
        Schema::dropIfExists('student_document_requests');
        Schema::dropIfExists('student_holds');

        Schema::table('students', function (Blueprint $table) {
            $table->dropColumn([
                'preferred_name',
                'phone',
                'address_line_1',
                'address_line_2',
                'city',
                'state_province',
                'postal_code',
                'country',
                'emergency_contact_name',
                'emergency_contact_relationship',
                'emergency_contact_phone',
            ]);
        });
    }
};
