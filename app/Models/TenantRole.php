<?php

namespace App\Models;

use App\Enums\TenantPermission;
use App\Models\Concerns\BelongsToTenant;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class TenantRole extends Model
{
    use BelongsToTenant;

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

    /**
     * @return array<int, string>
     */
    public static function administratorPermissions(): array
    {
        return array_map(
            fn (TenantPermission $permission) => $permission->value,
            TenantPermission::cases(),
        );
    }

    /**
     * Students own their learning and payment actions, but never staff administration.
     *
     * @return array<int, string>
     */
    public static function studentPermissions(): array
    {
        return [
            TenantPermission::ViewCatalog->value,
            TenantPermission::ViewEnrollments->value,
            TenantPermission::CreateEnrollments->value,
            TenantPermission::DeleteEnrollments->value,
            TenantPermission::ViewAssignments->value,
            TenantPermission::SubmitAssignments->value,
            TenantPermission::ViewGrades->value,
            TenantPermission::ViewSchedule->value,
            TenantPermission::ViewResources->value,
            TenantPermission::ViewCommunications->value,
            TenantPermission::ViewTuition->value,
            TenantPermission::PayTuition->value,
            TenantPermission::UpdateLessonProgress->value,
            TenantPermission::ViewStudentProfile->value,
            TenantPermission::UpdateStudentProfile->value,
            TenantPermission::ViewHolds->value,
            TenantPermission::ViewDocuments->value,
            TenantPermission::RequestDocuments->value,
            TenantPermission::ViewAdvising->value,
            TenantPermission::RequestAdvising->value,
            TenantPermission::ViewSupport->value,
            TenantPermission::RequestSupport->value,
            TenantPermission::ViewFinancialAid->value,
            TenantPermission::ViewPaymentPlans->value,
            TenantPermission::ViewAttendance->value,
            TenantPermission::ViewMessages->value,
        ];
    }

    /**
     * Teachers get academic CRUD for their sections and read-only student records.
     * Finance, tuition, user, role, and enrollment administration are excluded.
     *
     * @return array<int, string>
     */
    public static function teacherPermissions(): array
    {
        return [
            TenantPermission::ViewStudents->value,
            TenantPermission::ViewCourses->value,
            TenantPermission::ManageCourseContent->value,
            TenantPermission::ViewAssignments->value,
            TenantPermission::ManageAssignments->value,
            TenantPermission::ViewGrades->value,
            TenantPermission::ManageGrades->value,
            TenantPermission::ViewSchedule->value,
            TenantPermission::ViewResources->value,
            TenantPermission::ManageResources->value,
            TenantPermission::ViewCommunications->value,
            TenantPermission::ManageCommunications->value,
            TenantPermission::ViewAttendance->value,
            TenantPermission::ManageAttendance->value,
            TenantPermission::ViewMessages->value,
            TenantPermission::ManageMessages->value,
            TenantPermission::ViewAdvising->value,
            TenantPermission::ManageAdvising->value,
            TenantPermission::ViewSupport->value,
            TenantPermission::ManageSupport->value,
        ];
    }

    /**
     * @return array<int, string>
     */
    public static function financePermissions(): array
    {
        return [
            TenantPermission::ViewFinance->value,
            TenantPermission::ManageFinance->value,
            TenantPermission::ViewFinancialAid->value,
            TenantPermission::ManageFinancialAid->value,
            TenantPermission::ViewPaymentPlans->value,
            TenantPermission::ManagePaymentPlans->value,
        ];
    }

    /**
     * @return array<int, string>
     */
    public static function permissionsFor(string $roleName): array
    {
        return match ($roleName) {
            'Administrator' => self::administratorPermissions(),
            'Student' => self::studentPermissions(),
            'Teacher' => self::teacherPermissions(),
            'Finance' => self::financePermissions(),
            default => [],
        };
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
                fn (string $permission) => ['permission' => $permission],
                self::administratorPermissions(),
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

        $role->permissions()->createMany(
            array_map(
                fn (string $permission) => ['permission' => $permission],
                self::studentPermissions(),
            ),
        );

        return $role;
    }

    public static function createTeacher(int $tenantId): self
    {
        $role = self::create([
            'tenant_id' => $tenantId,
            'name' => 'Teacher',
            'is_system' => true,
        ]);

        $role->permissions()->createMany(
            array_map(
                fn (string $permission) => ['permission' => $permission],
                self::teacherPermissions(),
            ),
        );

        return $role;
    }

    public static function createFinance(int $tenantId): self
    {
        $role = self::create([
            'tenant_id' => $tenantId,
            'name' => 'Finance',
            'is_system' => true,
        ]);

        $role->permissions()->createMany(
            array_map(
                fn (string $permission) => ['permission' => $permission],
                self::financePermissions(),
            ),
        );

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
