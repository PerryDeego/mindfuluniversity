<?php

namespace App\Models;

use App\Concerns\HasTeams;
use App\Enums\TenantPermission;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Carbon;
use Laravel\Fortify\TwoFactorAuthenticatable;

/**
 * @property int $id
 * @property int $tenant_id
 * @property int|null $tenant_role_id
 * @property string $name
 * @property string $email
 * @property Carbon|null $email_verified_at
 * @property string $password
 * @property string|null $two_factor_secret
 * @property string|null $two_factor_recovery_codes
 * @property Carbon|null $two_factor_confirmed_at
 * @property string|null $remember_token
 * @property int|null $current_team_id
 * @property bool $is_active
 * @property Carbon|null $deactivated_at
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read TenantRole|null $tenantRole
 * @property-read Team|null $currentTeam
 * @property-read Collection<int, Team> $ownedTeams
 * @property-read Collection<int, Membership> $teamMemberships
 * @property-read Collection<int, Team> $teams
 */
#[Fillable(['tenant_id', 'tenant_role_id', 'name', 'email', 'password', 'current_team_id', 'is_active', 'deactivated_at'])]
#[Hidden(['password', 'two_factor_secret', 'two_factor_recovery_codes', 'remember_token'])]
class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, HasTeams, Notifiable, TwoFactorAuthenticatable;

    /**
     * Get the tenant this user belongs to.
     *
     * @return BelongsTo<Tenant, $this>
     */
    public function tenant(): BelongsTo
    {
        return $this->belongsTo(Tenant::class, 'tenant_id', 'tenant_id');
    }

    /**
     * @return BelongsTo<TenantRole, $this>
     */
    public function tenantRole(): BelongsTo
    {
        return $this->belongsTo(TenantRole::class, 'tenant_role_id');
    }

    /**
     * @return HasOne<Student, $this>
     */
    public function student(): HasOne
    {
        return $this->hasOne(Student::class);
    }

    /**
     * @return HasOne<Teacher, $this>
     */
    public function teacher(): HasOne
    {
        return $this->hasOne(Teacher::class);
    }

    public function hasTenantPermission(TenantPermission|string $permission): bool
    {
        $permissionValue = $permission instanceof TenantPermission
            ? $permission->value
            : $permission;

        if (! $this->relationLoaded('tenantRole')) {
            $this->load('tenantRole.permissions');
        }

        return $this->tenantRole?->permissions->contains('permission', $permissionValue) ?? false;
    }

    /**
     * Whether this account uses the canonical Student role.
     */
    public function isStudentRole(): bool
    {
        $this->loadMissing('tenantRole');

        return strtolower((string) $this->tenantRole?->name) === 'student';
    }

    /**
     * Resolve the Student profile owned by this account inside its own tenant.
     *
     * Older schools can have a Student account without a matching profile row
     * (for example when the role was assigned directly in the database). Self-
     * service pages must not fail in that case, so the canonical Student role
     * heals its own link on first use. Custom roles keep their existing linked
     * profile when one exists and are never silently given a new one.
     */
    public function studentProfile(): ?Student
    {
        if ($this->isStudentRole()) {
            [$firstName, $lastName] = $this->nameParts();

            return Student::query()->firstOrCreate(
                [
                    'tenant_id' => $this->tenant_id,
                    'user_id' => $this->id,
                ],
                [
                    'first_name' => $firstName,
                    'last_name' => $lastName,
                    'grade' => 'Ungraded',
                ],
            );
        }

        return Student::query()
            ->where('tenant_id', $this->tenant_id)
            ->where('user_id', $this->id)
            ->first();
    }

    /**
     * @throws ModelNotFoundException
     */
    public function studentProfileOrFail(): Student
    {
        $student = $this->studentProfile();

        if ($student === null) {
            throw (new ModelNotFoundException)->setModel(Student::class);
        }

        return $student;
    }

    /**
     * Keep the canonical Student/Teacher profile row in sync with the account's
     * role so role-based navigation and self-service controllers both work.
     */
    public function syncRoleProfile(): void
    {
        // Reload even when the relation was cached earlier in the request (for
        // example while checking the actor's current role permissions).
        $this->load('tenantRole');
        $roleName = strtolower((string) $this->tenantRole?->name);

        if (! in_array($roleName, ['student', 'teacher', 'faculty'], true)) {
            return;
        }

        [$firstName, $lastName] = $this->nameParts();

        if ($roleName === 'student') {
            $this->studentProfile();

            return;
        }

        Teacher::query()->firstOrCreate(
            ['tenant_id' => $this->tenant_id, 'user_id' => $this->id],
            [
                'first_name' => $firstName,
                'last_name' => $lastName,
                'subject' => 'General',
            ],
        );
    }

    /**
     * @return array{0: string, 1: string}
     */
    private function nameParts(): array
    {
        $parts = preg_split('/\s+/', trim($this->name), 2) ?: [];
        $firstName = $parts[0] ?? '';
        $lastName = $parts[1] ?? '';

        if ($firstName === '') {
            return ['Account', 'Holder'];
        }

        return [$firstName, $lastName === '' ? 'Account' : $lastName];
    }

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'two_factor_confirmed_at' => 'datetime',
            'is_active' => 'boolean',
            'deactivated_at' => 'datetime',
        ];
    }
}
