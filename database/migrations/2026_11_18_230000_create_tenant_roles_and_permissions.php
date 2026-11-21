<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    private const PERMISSIONS = [
        'students.view',
        'students.create',
        'students.update',
        'students.delete',
        'teachers.view',
        'teachers.create',
        'teachers.update',
        'teachers.delete',
        'courses.view',
        'courses.create',
        'courses.update',
        'courses.delete',
        'enrollments.view',
        'enrollments.create',
        'enrollments.update',
        'enrollments.delete',
        'reports.view',
        'reports.create',
        'catalog.view',
        'sections.manage',
        'terms.manage',
        'users.manage',
        'roles.manage',
    ];

    public function up(): void
    {
        Schema::create('tenant_roles', function (Blueprint $table) {
            $table->id();
            $table->integer('tenant_id')->index();
            $table->string('name', 80);
            $table->boolean('is_system')->default(false);
            $table->timestamps();
            $table->unique(['tenant_id', 'name']);
        });

        Schema::create('tenant_role_permissions', function (Blueprint $table) {
            $table->unsignedBigInteger('tenant_role_id');
            $table->string('permission', 100);
            $table->primary(['tenant_role_id', 'permission']);
        });

        Schema::table('users', function (Blueprint $table) {
            $table->unsignedBigInteger('tenant_role_id')->nullable()->index()->after('tenant_id');
        });

        $timestamp = now();

        foreach (DB::table('tenants')->pluck('tenant_id') as $tenantId) {
            $roleId = DB::table('tenant_roles')->insertGetId([
                'tenant_id' => $tenantId,
                'name' => 'Administrator',
                'is_system' => true,
                'created_at' => $timestamp,
                'updated_at' => $timestamp,
            ]);

            DB::table('tenant_role_permissions')->insert(
                array_map(
                    fn (string $permission) => [
                        'tenant_role_id' => $roleId,
                        'permission' => $permission,
                    ],
                    self::PERMISSIONS,
                ),
            );

            $studentRoleId = DB::table('tenant_roles')->insertGetId([
                'tenant_id' => $tenantId,
                'name' => 'Student',
                'is_system' => true,
                'created_at' => $timestamp,
                'updated_at' => $timestamp,
            ]);

            DB::table('tenant_role_permissions')->insert([
                ['tenant_role_id' => $studentRoleId, 'permission' => 'catalog.view'],
                ['tenant_role_id' => $studentRoleId, 'permission' => 'enrollments.view'],
                ['tenant_role_id' => $studentRoleId, 'permission' => 'enrollments.create'],
                ['tenant_role_id' => $studentRoleId, 'permission' => 'enrollments.delete'],
            ]);

            $firstUserId = DB::table('users')
                ->where('tenant_id', $tenantId)
                ->orderBy('id')
                ->value('id');

            if ($firstUserId !== null) {
                DB::table('users')
                    ->where('id', $firstUserId)
                    ->whereNull('tenant_role_id')
                    ->update(['tenant_role_id' => $roleId]);
            }
        }
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropIndex(['tenant_role_id']);
            $table->dropColumn('tenant_role_id');
        });

        Schema::dropIfExists('tenant_role_permissions');
        Schema::dropIfExists('tenant_roles');
    }
};
