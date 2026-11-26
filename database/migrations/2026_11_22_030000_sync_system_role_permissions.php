<?php

use App\Models\TenantRole;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Reconcile the built-in roles for every existing tenant with the canonical
     * matrix in TenantRole. Custom roles are never modified.
     */
    public function up(): void
    {
        foreach (DB::table('tenants')->pluck('tenant_id') as $tenantId) {
            foreach (['Administrator', 'Student', 'Teacher', 'Finance'] as $roleName) {
                $roleId = DB::table('tenant_roles')
                    ->where('tenant_id', $tenantId)
                    ->where('name', $roleName)
                    ->where('is_system', true)
                    ->value('id');

                if ($roleId === null) {
                    $roleId = DB::table('tenant_roles')->insertGetId([
                        'tenant_id' => $tenantId,
                        'name' => $roleName,
                        'is_system' => true,
                        'created_at' => now(),
                        'updated_at' => now(),
                    ]);
                }

                $permissions = TenantRole::permissionsFor($roleName);

                DB::table('tenant_role_permissions')
                    ->where('tenant_role_id', $roleId)
                    ->whereNotIn('permission', $permissions)
                    ->delete();

                foreach ($permissions as $permission) {
                    DB::table('tenant_role_permissions')->insertOrIgnore([
                        'tenant_role_id' => $roleId,
                        'permission' => $permission,
                    ]);
                }
            }
        }
    }

    public function down(): void
    {
        // Historical grants are intentionally not restored. The canonical
        // matrix is the source of truth for built-in roles.
    }
};
