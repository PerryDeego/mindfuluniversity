<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Existing accounts can have a canonical Student/Teacher role without the
     * matching profile row. Link those profiles so role-based navigation and
     * self-service controllers have a tenant-owned record to work with.
     */
    public function up(): void
    {
        $roles = DB::table('tenant_roles')->get(['id', 'name']);

        $studentRoleIds = $roles
            ->filter(fn (object $role): bool => strtolower((string) $role->name) === 'student')
            ->pluck('id')
            ->all();
        $teacherRoleIds = $roles
            ->filter(fn (object $role): bool => in_array(strtolower((string) $role->name), ['teacher', 'faculty'], true))
            ->pluck('id')
            ->all();

        $now = now();

        if ($studentRoleIds !== []) {
            DB::table('users')
                ->whereIn('tenant_role_id', $studentRoleIds)
                ->orderBy('id')
                ->get(['id', 'tenant_id', 'name'])
                ->each(function (object $user) use ($now): void {
                    $linked = DB::table('students')
                        ->where('tenant_id', $user->tenant_id)
                        ->where('user_id', $user->id)
                        ->exists();

                    if ($linked) {
                        return;
                    }

                    [$firstName, $lastName] = $this->splitName((string) $user->name);

                    DB::table('students')->insert([
                        'tenant_id' => $user->tenant_id,
                        'user_id' => $user->id,
                        'first_name' => $firstName,
                        'last_name' => $lastName,
                        'grade' => 'Ungraded',
                        'created_at' => $now,
                    ]);
                });
        }

        if ($teacherRoleIds !== []) {
            DB::table('users')
                ->whereIn('tenant_role_id', $teacherRoleIds)
                ->orderBy('id')
                ->get(['id', 'tenant_id', 'name'])
                ->each(function (object $user) use ($now): void {
                    $linked = DB::table('teachers')
                        ->where('tenant_id', $user->tenant_id)
                        ->where('user_id', $user->id)
                        ->exists();

                    if ($linked) {
                        return;
                    }

                    [$firstName, $lastName] = $this->splitName((string) $user->name);

                    DB::table('teachers')->insert([
                        'tenant_id' => $user->tenant_id,
                        'user_id' => $user->id,
                        'first_name' => $firstName,
                        'last_name' => $lastName,
                        'subject' => 'General',
                        'created_at' => $now,
                    ]);
                });
        }
    }

    /**
     * @return array{0: string, 1: string}
     */
    private function splitName(string $name): array
    {
        $parts = preg_split('/\s+/', trim($name), 2) ?: [];
        $firstName = $parts[0] ?? '';
        $lastName = $parts[1] ?? '';

        if ($firstName === '') {
            $firstName = 'Student';
        }

        return [$firstName, $lastName === '' ? 'Account' : $lastName];
    }

    public function down(): void
    {
        // Linked profiles may have enrollments, grades, and other dependent
        // records, so this data backfill is intentionally irreversible.
    }
};
