<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Teachers may look up student records and academic progress, but they
     * are deliberately not granted finance.view / tuition.view.
     *
     * @var array<int, string>
     */
    private const PERMISSIONS = [
        'students.view',
        'grades.view',
    ];

    public function up(): void
    {
        $teacherRoleIds = DB::table('tenant_roles')
            ->where('name', 'Teacher')
            ->pluck('id');

        foreach ($teacherRoleIds as $roleId) {
            DB::table('tenant_role_permissions')->insertOrIgnore(
                array_map(fn (string $permission) => [
                    'tenant_role_id' => $roleId,
                    'permission' => $permission,
                ], self::PERMISSIONS),
            );
        }
    }

    public function down(): void
    {
        $teacherRoleIds = DB::table('tenant_roles')
            ->where('name', 'Teacher')
            ->pluck('id');

        DB::table('tenant_role_permissions')
            ->whereIn('tenant_role_id', $teacherRoleIds)
            ->whereIn('permission', self::PERMISSIONS)
            ->delete();
    }
};
