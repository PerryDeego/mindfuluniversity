<?php

namespace App\Http\Middleware;

use App\Enums\TenantPermission;
use App\Models\Teacher;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $user = $request->user();

        return [
            ...parent::share($request),
            'name' => config('app.name'),
            'auth' => [
                'user' => $user,
                'permissions' => fn () => $user?->tenantRole?->permissions
                    ->pluck('permission')
                    ->all() ?? [],
                'role_name' => fn () => $user?->tenantRole?->name,
                // Role is authoritative for navigation. The profile check is kept
                // as a fallback for custom roles that represent a student/faculty
                // member without using the canonical role name.
                'is_student' => fn () => $user !== null && (
                    $user->isStudentRole() || $user->studentProfile() !== null
                ),
                'is_teacher' => fn () => $user !== null && (
                    in_array(strtolower((string) $user->tenantRole?->name), ['teacher', 'faculty'], true) ||
                    Teacher::query()
                        ->where('tenant_id', $user->tenant_id)
                        ->where('user_id', $user->id)
                        ->exists()
                ),
                'student_action_items' => fn () => $this->studentActionItems($user),
            ],
            'sidebarOpen' => ! $request->hasCookie('sidebar_state') || $request->cookie('sidebar_state') === 'true',
            'currentTeam' => fn () => $user?->currentTeam ? $user->toUserTeam($user->currentTeam) : null,
            'teams' => fn () => $user?->toUserTeams(includeCurrent: true) ?? [],
        ];
    }

    /**
     * @return array{holds: int, bills: int, documents: int, messages: int, total: int}
     */
    private function studentActionItems(?User $user): array
    {
        $empty = ['holds' => 0, 'bills' => 0, 'documents' => 0, 'messages' => 0, 'total' => 0];

        if ($user === null) {
            return $empty;
        }

        $student = $user->studentProfile();

        if ($student === null) {
            return $empty;
        }

        $counts = [
            'holds' => $user->hasTenantPermission(TenantPermission::ViewHolds)
                ? DB::table('student_holds')
                    ->where('tenant_id', $user->tenant_id)
                    ->where('student_id', $student->student_id)
                    ->whereNull('resolved_at')
                    ->count()
                : 0,
            'bills' => $user->hasTenantPermission(TenantPermission::ViewTuition)
                ? $this->upcomingBillCount($user->tenant_id, $student->student_id)
                : 0,
            'documents' => $user->hasTenantPermission(TenantPermission::ViewDocuments)
                ? DB::table('student_document_requests')
                    ->where('tenant_id', $user->tenant_id)
                    ->where('student_id', $student->student_id)
                    ->where('status', 'requested')
                    ->count()
                : 0,
            'messages' => $user->hasTenantPermission(TenantPermission::ViewMessages)
                ? DB::table('student_messages')
                    ->where('tenant_id', $user->tenant_id)
                    ->where('student_id', $student->student_id)
                    ->whereNull('read_at')
                    ->whereNotNull('published_at')
                    ->where('published_at', '<=', now())
                    ->count()
                : 0,
        ];

        return [...$counts, 'total' => array_sum($counts)];
    }

    private function upcomingBillCount(int $tenantId, int $studentId): int
    {
        $payments = DB::table('student_payments')
            ->select('invoice_id')
            ->selectRaw('SUM(amount_cents) as paid_cents')
            ->where('tenant_id', $tenantId)
            ->groupBy('invoice_id');

        return DB::table('student_invoices as i')
            ->leftJoinSub($payments, 'p', 'p.invoice_id', '=', 'i.id')
            ->where('i.tenant_id', $tenantId)
            ->where('i.student_id', $studentId)
            ->whereNotNull('i.due_at')
            ->where('i.due_at', '<=', now()->addDays(30)->toDateString())
            ->whereRaw('COALESCE(p.paid_cents, 0) < i.amount_cents')
            ->count();
    }
}
