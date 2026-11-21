<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    private const PERMISSIONS = [
        'assignments.view',
        'assignments.submit',
        'assignments.manage',
        'grades.view',
        'grades.manage',
        'schedule.view',
        'resources.view',
        'resources.manage',
        'communications.view',
        'communications.manage',
        'finance.view',
        'finance.manage',
    ];

    public function up(): void
    {
        Schema::table('tenants', function (Blueprint $table) {
            $table->unsignedSmallInteger('graduation_credits_required')->default(120);
        });

        Schema::table('courses', function (Blueprint $table) {
            $table->decimal('credit_hours', 5, 2)->default(3);
        });

        Schema::table('course_sections', function (Blueprint $table) {
            $table->string('room_number', 80)->nullable();
            $table->json('exam_dates')->nullable();
            $table->unique(['id', 'tenant_id']);
        });

        Schema::table('students', function (Blueprint $table) {
            $table->unique(['student_id', 'tenant_id']);
        });

        Schema::table('users', function (Blueprint $table) {
            $table->unique(['id', 'tenant_id']);
        });

        Schema::create('assignments', function (Blueprint $table) {
            $table->id();
            $table->integer('tenant_id')->index();
            $table->unsignedBigInteger('course_section_id');
            $table->unsignedBigInteger('created_by');
            $table->string('title', 160);
            $table->text('description')->nullable();
            $table->dateTime('due_at')->nullable();
            $table->decimal('points_possible', 7, 2)->default(100);
            $table->decimal('weight_percent', 5, 2)->default(100);
            $table->timestamps();
            $table->index(['tenant_id', 'course_section_id', 'due_at']);
            $table->unique(['id', 'tenant_id']);
            $table->foreign(['course_section_id', 'tenant_id'])
                ->references(['id', 'tenant_id'])->on('course_sections')->cascadeOnDelete();
            $table->foreign(['created_by', 'tenant_id'])
                ->references(['id', 'tenant_id'])->on('users')->restrictOnDelete();
        });

        Schema::create('assignment_submissions', function (Blueprint $table) {
            $table->id();
            $table->integer('tenant_id')->index();
            $table->unsignedBigInteger('assignment_id');
            $table->unsignedInteger('student_id');
            $table->text('response')->nullable();
            $table->string('file_path')->nullable();
            $table->decimal('score', 7, 2)->nullable();
            $table->text('teacher_feedback')->nullable();
            $table->dateTime('submitted_at')->nullable();
            $table->timestamps();
            $table->unique(['assignment_id', 'student_id']);
            $table->foreign(['assignment_id', 'tenant_id'])
                ->references(['id', 'tenant_id'])->on('assignments')->cascadeOnDelete();
            $table->foreign(['student_id', 'tenant_id'])
                ->references(['student_id', 'tenant_id'])->on('students')->cascadeOnDelete();
        });

        Schema::create('course_resources', function (Blueprint $table) {
            $table->id();
            $table->integer('tenant_id')->index();
            $table->unsignedBigInteger('course_section_id');
            $table->unsignedBigInteger('uploaded_by');
            $table->string('title', 160);
            $table->string('resource_type', 40)->default('study guide');
            $table->string('file_path')->nullable();
            $table->text('external_url')->nullable();
            $table->timestamps();
            $table->foreign(['course_section_id', 'tenant_id'])
                ->references(['id', 'tenant_id'])->on('course_sections')->cascadeOnDelete();
            $table->foreign(['uploaded_by', 'tenant_id'])
                ->references(['id', 'tenant_id'])->on('users')->restrictOnDelete();
        });

        Schema::create('campus_posts', function (Blueprint $table) {
            $table->id();
            $table->integer('tenant_id')->index();
            $table->unsignedBigInteger('created_by');
            $table->string('type', 20)->default('announcement');
            $table->string('title', 160);
            $table->text('body');
            $table->dateTime('starts_at')->nullable();
            $table->dateTime('ends_at')->nullable();
            $table->dateTime('published_at')->nullable();
            $table->timestamps();
            $table->index(['tenant_id', 'published_at']);
            $table->foreign(['created_by', 'tenant_id'])
                ->references(['id', 'tenant_id'])->on('users')->restrictOnDelete();
        });

        Schema::create('student_invoices', function (Blueprint $table) {
            $table->id();
            $table->integer('tenant_id')->index();
            $table->unsignedInteger('student_id');
            $table->string('invoice_number', 50);
            $table->text('description');
            $table->unsignedBigInteger('amount_cents');
            $table->date('due_at')->nullable();
            $table->timestamps();
            $table->unique(['tenant_id', 'invoice_number']);
            $table->unique(['id', 'tenant_id']);
            $table->foreign(['student_id', 'tenant_id'])
                ->references(['student_id', 'tenant_id'])->on('students')->cascadeOnDelete();
        });

        Schema::create('student_payments', function (Blueprint $table) {
            $table->id();
            $table->integer('tenant_id')->index();
            $table->unsignedBigInteger('invoice_id');
            $table->unsignedBigInteger('amount_cents');
            $table->dateTime('received_at');
            $table->string('reference', 100)->nullable();
            $table->timestamps();
            $table->index(['tenant_id', 'received_at']);
            $table->foreign(['invoice_id', 'tenant_id'])
                ->references(['id', 'tenant_id'])->on('student_invoices')->cascadeOnDelete();
        });

        Schema::create('tenant_grading_scales', function (Blueprint $table) {
            $table->id();
            $table->integer('tenant_id')->index();
            $table->string('letter_grade', 12);
            $table->decimal('minimum_percent', 5, 2);
            $table->decimal('gpa_points', 3, 2);
            $table->timestamps();
            $table->unique(['tenant_id', 'letter_grade']);
            $table->unique(['tenant_id', 'minimum_percent']);
        });

        Schema::create('grade_comment_banks', function (Blueprint $table) {
            $table->id();
            $table->integer('tenant_id')->index();
            $table->unsignedBigInteger('created_by');
            $table->string('title', 80);
            $table->text('body');
            $table->timestamps();
            $table->unique(['tenant_id', 'created_by', 'title']);
            $table->foreign(['created_by', 'tenant_id'])
                ->references(['id', 'tenant_id'])->on('users')->cascadeOnDelete();
        });

        foreach (DB::table('tenants')->pluck('tenant_id') as $tenantId) {
            $financeRoleId = DB::table('tenant_roles')
                ->where('tenant_id', $tenantId)
                ->where('name', 'Finance')
                ->value('id');
            if ($financeRoleId === null) {
                $financeRoleId = DB::table('tenant_roles')->insertGetId([
                    'tenant_id' => $tenantId,
                    'name' => 'Finance',
                    'is_system' => true,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
                DB::table('tenant_role_permissions')->insert([
                    ['tenant_role_id' => $financeRoleId, 'permission' => 'finance.view'],
                    ['tenant_role_id' => $financeRoleId, 'permission' => 'finance.manage'],
                ]);
            }

            foreach ([
                ['A', 93, 4.0], ['A-', 90, 3.7], ['B+', 87, 3.3], ['B', 83, 3.0],
                ['B-', 80, 2.7], ['C+', 77, 2.3], ['C', 73, 2.0], ['C-', 70, 1.7],
                ['D+', 67, 1.3], ['D', 63, 1.0], ['D-', 60, 0.7], ['F', 0, 0.0],
            ] as [$letter, $minimum, $points]) {
                DB::table('tenant_grading_scales')->insert([
                    'tenant_id' => $tenantId,
                    'letter_grade' => $letter,
                    'minimum_percent' => $minimum,
                    'gpa_points' => $points,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }

            $roles = DB::table('tenant_roles')->where('tenant_id', $tenantId)->get(['id', 'name']);
            foreach ($roles as $role) {
                if ($role->name === 'Administrator') {
                    $permissions = self::PERMISSIONS;
                } elseif ($role->name === 'Student') {
                    $permissions = [
                        'assignments.view', 'assignments.submit', 'grades.view',
                        'schedule.view', 'resources.view', 'communications.view',
                    ];
                } elseif ($role->name === 'Teacher') {
                    $permissions = [
                        'assignments.view', 'assignments.manage', 'grades.manage',
                        'schedule.view', 'resources.view', 'resources.manage', 'communications.view',
                    ];
                } elseif ($role->name === 'Finance') {
                    $permissions = ['finance.view', 'finance.manage'];
                } else {
                    $permissions = [];
                }

                DB::table('tenant_role_permissions')->insertOrIgnore(
                    array_map(fn (string $permission) => [
                        'tenant_role_id' => $role->id,
                        'permission' => $permission,
                    ], $permissions),
                );
            }
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('student_payments');
        Schema::dropIfExists('student_invoices');
        Schema::dropIfExists('grade_comment_banks');
        Schema::dropIfExists('tenant_grading_scales');
        Schema::dropIfExists('campus_posts');
        Schema::dropIfExists('course_resources');
        Schema::dropIfExists('assignment_submissions');
        Schema::dropIfExists('assignments');

        Schema::table('course_sections', function (Blueprint $table) {
            $table->dropUnique(['id', 'tenant_id']);
            $table->dropColumn(['room_number', 'exam_dates']);
        });

        Schema::table('students', function (Blueprint $table) {
            $table->dropUnique(['student_id', 'tenant_id']);
        });

        Schema::table('users', function (Blueprint $table) {
            $table->dropUnique(['id', 'tenant_id']);
        });

        Schema::table('courses', function (Blueprint $table) {
            $table->dropColumn('credit_hours');
        });

        Schema::table('tenants', function (Blueprint $table) {
            $table->dropColumn('graduation_credits_required');
        });

        DB::table('tenant_role_permissions')->whereIn('permission', self::PERMISSIONS)->delete();
    }
};
