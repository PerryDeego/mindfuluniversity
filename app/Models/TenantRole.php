<?php

namespace App\Models;

use App\Enums\TenantPermission;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class TenantRole extends Model
{
    protected $fillable = [
        'tenant_id',
        'name',
        'is_system',
    ];

    protected function casts(): array
    {
        return [
            'is_system' => 'boolean',
        ];
    }

    public static function createAdministrator(int $tenantId): self
    {
        $role = self::create([
            'tenant_id' => $tenantId,
            'name' => 'Administrator',
            'is_system' => true,
        ]);

        $role->permissions()->createMany(
            array_map(
                fn (TenantPermission $permission) => ['permission' => $permission->value],
                TenantPermission::cases(),
            ),
        );

        return $role;
    }

    public static function createStudent(int $tenantId): self
    {
        $role = self::create([
            'tenant_id' => $tenantId,
            'name' => 'Student',
            'is_system' => true,
        ]);

        $role->permissions()->createMany([
            ['permission' => TenantPermission::ViewCatalog->value],
            ['permission' => TenantPermission::ViewEnrollments->value],
            ['permission' => TenantPermission::CreateEnrollments->value],
            ['permission' => TenantPermission::DeleteEnrollments->value],
            ['permission' => TenantPermission::ViewAssignments->value],
            ['permission' => TenantPermission::SubmitAssignments->value],
            ['permission' => TenantPermission::ViewGrades->value],
            ['permission' => TenantPermission::ViewSchedule->value],
            ['permission' => TenantPermission::ViewResources->value],
            ['permission' => TenantPermission::ViewCommunications->value],
        ]);

        return $role;
    }

    public static function createTeacher(int $tenantId): self
    {
        $role = self::create([
            'tenant_id' => $tenantId,
            'name' => 'Teacher',
            'is_system' => true,
        ]);

        $role->permissions()->createMany([
            ['permission' => TenantPermission::ViewCourses->value],
            ['permission' => TenantPermission::ManageCourseContent->value],
            ['permission' => TenantPermission::ViewAssignments->value],
            ['permission' => TenantPermission::ManageAssignments->value],
            ['permission' => TenantPermission::ManageGrades->value],
            ['permission' => TenantPermission::ViewSchedule->value],
            ['permission' => TenantPermission::ViewResources->value],
            ['permission' => TenantPermission::ManageResources->value],
            ['permission' => TenantPermission::ViewCommunications->value],
        ]);

        return $role;
    }

    public static function createFinance(int $tenantId): self
    {
        $role = self::create([
            'tenant_id' => $tenantId,
            'name' => 'Finance',
            'is_system' => true,
        ]);

        $role->permissions()->createMany([
            ['permission' => TenantPermission::ViewFinance->value],
            ['permission' => TenantPermission::ManageFinance->value],
        ]);

        return $role;
    }

    /**
     * @return HasMany<TenantRolePermission, $this>
     */
    public function permissions(): HasMany
    {
        return $this->hasMany(TenantRolePermission::class);
    }

    /**
     * @return HasMany<User, $this>
     */
    public function users(): HasMany
    {
        return $this->hasMany(User::class, 'tenant_role_id');
    }
}
