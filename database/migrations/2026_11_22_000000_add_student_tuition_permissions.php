<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /** @var array<int, string> */
    private const PERMISSIONS = [
        'tuition.view',
        'tuition.pay',
    ];

    public function up(): void
    {
        // Roles and permissions are stored per tenant. Grant the new
        // self-service tuition permissions to every school's administrator
        // and student roles so existing installations are upgraded too.
        $roleIds = DB::table('tenant_roles')
            ->whereIn('name', ['Administrator', 'Student'])
            ->pluck('id');

        foreach ($roleIds as $roleId) {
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
        DB::table('tenant_role_permissions')
            ->whereIn('permission', self::PERMISSIONS)
            ->delete();
    }
};
