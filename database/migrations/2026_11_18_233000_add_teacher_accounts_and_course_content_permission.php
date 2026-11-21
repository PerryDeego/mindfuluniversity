<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('teachers', function (Blueprint $table) {
            $table->foreignId('user_id')
                ->nullable()
                ->unique()
                ->constrained()
                ->nullOnDelete();
        });

        foreach (DB::table('tenants')->pluck('tenant_id') as $tenantId) {
            $administratorRoleId = DB::table('tenant_roles')
                ->where('tenant_id', $tenantId)
                ->where('name', 'Administrator')
                ->value('id');

            if ($administratorRoleId !== null) {
                DB::table('tenant_role_permissions')->insertOrIgnore([
                    'tenant_role_id' => $administratorRoleId,
                    'permission' => 'course-content.manage',
                ]);
            }

            $teacherRoleId = DB::table('tenant_roles')
                ->where('tenant_id', $tenantId)
                ->where('name', 'Teacher')
                ->value('id');

            if ($teacherRoleId === null) {
                $teacherRoleId = DB::table('tenant_roles')->insertGetId([
                    'tenant_id' => $tenantId,
                    'name' => 'Teacher',
                    'is_system' => true,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);

                DB::table('tenant_role_permissions')->insert([
                    ['tenant_role_id' => $teacherRoleId, 'permission' => 'courses.view'],
                    ['tenant_role_id' => $teacherRoleId, 'permission' => 'course-content.manage'],
                ]);
            }
        }
    }

    public function down(): void
    {
        DB::table('tenant_role_permissions')
            ->where('permission', 'course-content.manage')
            ->delete();

        DB::table('tenant_roles')
            ->where('name', 'Teacher')
            ->where('is_system', true)
            ->whereNotExists(function ($query) {
                $query->selectRaw('1')
                    ->from('users')
                    ->whereColumn('users.tenant_role_id', 'tenant_roles.id');
            })
            ->delete();

        Schema::table('teachers', function (Blueprint $table) {
            $table->dropForeign(['user_id']);
            $table->dropUnique(['user_id']);
            $table->dropColumn('user_id');
        });
    }
};
