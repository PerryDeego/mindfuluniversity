<?php

namespace App\Http\Controllers;

use App\Actions\Teams\CreateTeam;
use App\Enums\TenantPermission;
use App\Models\TenantRole;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class UserController extends Controller
{
    public function __construct(private CreateTeam $createTeam) {}

    public function index(): Response
    {
        $actor = Auth::user();
        $canManageUsers = $actor->hasTenantPermission(TenantPermission::ManageUsers);
        $canManageRoles = $actor->hasTenantPermission(TenantPermission::ManageRoles);

        $roles = TenantRole::query()
            ->where('tenant_id', $actor->tenant_id)
            ->with(['permissions', 'users'])
            ->orderBy('name')
            ->get()
            ->map(fn (TenantRole $role) => [
                'id' => $role->id,
                'name' => $role->name,
                'is_system' => $role->is_system,
                'permissions' => $role->permissions->pluck('permission')->all(),
                'users_count' => $role->users->count(),
            ]);

        $users = $canManageUsers
            ? User::query()
                ->where('tenant_id', $actor->tenant_id)
                ->with('tenantRole.permissions')
                ->orderBy('name')
                ->get(['id', 'tenant_id', 'tenant_role_id', 'name', 'email', 'is_active', 'deactivated_at'])
                ->map(fn (User $user): array => [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'tenant_role_id' => $user->tenant_role_id,
                    'role_name' => $user->tenantRole?->name,
                    'is_admin' => $user->tenantRole?->name === 'Administrator'
                        || $user->hasTenantPermission(TenantPermission::ManageUsers),
                    'is_active' => (bool) $user->is_active,
                    'deactivated_at' => $user->deactivated_at?->toDateTimeString(),
                ])
            : collect();

        return Inertia::render('users/index', [
            'users' => $users,
            'roles' => $roles,
            'permissions' => TenantPermission::options(),
            'canManageUsers' => $canManageUsers,
            'canManageRoles' => $canManageRoles,
        ]);
    }

    public function assignRole(Request $request, int $userId): RedirectResponse
    {
        $actor = Auth::user();
        $validated = $request->validate([
            'tenant_role_id' => [
                'nullable',
                'integer',
                Rule::exists('tenant_roles', 'id')->where('tenant_id', $actor->tenant_id),
            ],
        ]);

        $user = User::query()
            ->where('tenant_id', $actor->tenant_id)
            ->findOrFail($userId);

        $newRole = isset($validated['tenant_role_id'])
            ? TenantRole::query()
                ->where('tenant_id', $actor->tenant_id)
                ->whereKey($validated['tenant_role_id'])
                ->firstOrFail()
            : null;

        if (
            $user->hasTenantPermission(TenantPermission::ManageRoles) &&
            ! $newRole?->permissions()->where('permission', TenantPermission::ManageRoles->value)->exists() &&
            ! $this->hasAnotherRoleManager($actor->tenant_id, exceptUserId: $user->id)
        ) {
            return back()->withErrors([
                'tenant_role_id' => 'At least one user must keep permission to manage roles.',
            ]);
        }

        $user->update(['tenant_role_id' => $newRole?->id]);
        $user->syncRoleProfile();

        return back()->with('success', 'User role updated.');
    }

    public function store(Request $request): RedirectResponse
    {
        $actor = Auth::user();
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'email', 'max:255', Rule::unique('users', 'email')],
            'password' => ['required', 'string', 'min:12', 'confirmed'],
            'tenant_role_id' => [
                'required',
                'integer',
                Rule::exists('tenant_roles', 'id')->where('tenant_id', $actor->tenant_id),
            ],
        ]);

        DB::transaction(function () use ($validated, $actor): void {
            $user = User::create([
                'tenant_id' => $actor->tenant_id,
                'tenant_role_id' => $validated['tenant_role_id'],
                'name' => $validated['name'],
                'email' => $validated['email'],
                'password' => $validated['password'],
            ]);

            $user->syncRoleProfile();
            $this->createTeam->handle($user, $user->name."'s Team", isPersonal: true);
        });

        return back()->with('success', 'School account created.');
    }

    public function storeRole(Request $request): RedirectResponse
    {
        $tenantId = Auth::user()->tenant_id;
        $validated = $this->validateRole($request, $tenantId);

        DB::transaction(function () use ($validated, $tenantId): void {
            $role = TenantRole::create([
                'tenant_id' => $tenantId,
                'name' => $validated['name'],
            ]);
            $this->replacePermissions($role, $validated['permissions']);
        });

        return back()->with('success', 'Role created.');
    }

    public function updateRole(Request $request, int $roleId): RedirectResponse
    {
        $tenantId = Auth::user()->tenant_id;
        $role = TenantRole::query()
            ->where('tenant_id', $tenantId)
            ->findOrFail($roleId);

        abort_if($role->is_system, 403);

        $validated = $this->validateRole($request, $tenantId, $role->id);
        $removesRoleManagement = $role->permissions()
            ->where('permission', TenantPermission::ManageRoles->value)
            ->exists()
            && ! in_array(TenantPermission::ManageRoles->value, $validated['permissions'], true);

        if (
            $removesRoleManagement &&
            $role->users()->exists() &&
            ! $this->hasAnotherRoleManager($tenantId, exceptRoleId: $role->id)
        ) {
            return back()->withErrors([
                'permissions' => 'At least one user must keep permission to manage roles.',
            ]);
        }

        DB::transaction(function () use ($role, $validated): void {
            $role->update(['name' => $validated['name']]);
            $this->replacePermissions($role, $validated['permissions']);
        });

        return back()->with('success', 'Role updated.');
    }

    public function destroyRole(int $roleId): RedirectResponse
    {
        $role = TenantRole::query()
            ->where('tenant_id', Auth::user()->tenant_id)
            ->findOrFail($roleId);

        abort_if($role->is_system, 403);

        if ($role->users()->exists()) {
            return back()->withErrors([
                'role' => 'Reassign this role’s users before deleting it.',
            ]);
        }

        DB::transaction(function () use ($role): void {
            $role->permissions()->delete();
            $role->delete();
        });

        return back()->with('success', 'Role deleted.');
    }

    public function toggleActive(Request $request, int $userId): RedirectResponse
    {
        $actor = Auth::user();
        $validated = $request->validate([
            'is_active' => ['required', 'boolean'],
        ]);

        $user = User::query()
            ->where('tenant_id', $actor->tenant_id)
            ->findOrFail($userId);

        if ($user->id === $actor->id) {
            return back()->withErrors(['is_active' => 'You cannot deactivate your own account.']);
        }

        $isActive = (bool) $validated['is_active'];

        if (
            ! $isActive &&
            $user->hasTenantPermission(TenantPermission::ManageUsers) &&
            ! User::query()
                ->where('tenant_id', $actor->tenant_id)
                ->where('is_active', true)
                ->where('id', '!=', $user->id)
                ->whereHas('tenantRole.permissions', fn ($query) => $query
                    ->where('permission', TenantPermission::ManageUsers->value))
                ->exists()
        ) {
            return back()->withErrors([
                'is_active' => 'At least one active user must keep permission to manage users.',
            ]);
        }

        $user->forceFill([
            'is_active' => $isActive,
            'deactivated_at' => $isActive ? null : now(),
        ])->save();

        return back()->with('success', $isActive ? 'User account activated.' : 'User account deactivated.');
    }

    /**
     * @return array{name: string, permissions: array<int, string>}
     */
    private function validateRole(Request $request, int $tenantId, ?int $roleId = null): array
    {
        $permissionValues = array_map(
            fn (TenantPermission $permission) => $permission->value,
            TenantPermission::cases(),
        );

        return $request->validate([
            'name' => [
                'required',
                'string',
                'max:80',
                Rule::unique('tenant_roles', 'name')
                    ->where('tenant_id', $tenantId)
                    ->ignore($roleId),
            ],
            'permissions' => ['present', 'array'],
            'permissions.*' => ['string', 'distinct', Rule::in($permissionValues)],
        ]);
    }

    /**
     * @param  array<int, string>  $permissions
     */
    private function replacePermissions(TenantRole $role, array $permissions): void
    {
        $role->permissions()->delete();
        $role->permissions()->createMany(
            array_map(
                fn (string $permission) => ['permission' => $permission],
                $permissions,
            ),
        );
    }

    private function hasAnotherRoleManager(
        int $tenantId,
        ?int $exceptRoleId = null,
        ?int $exceptUserId = null,
    ): bool {
        return User::query()
            ->where('tenant_id', $tenantId)
            ->when($exceptUserId, fn ($query) => $query->where('id', '!=', $exceptUserId))
            ->when($exceptRoleId, fn ($query) => $query->where('tenant_role_id', '!=', $exceptRoleId))
            ->whereHas('tenantRole.permissions', fn ($query) => $query
                ->where('permission', TenantPermission::ManageRoles->value))
            ->exists();
    }
}
