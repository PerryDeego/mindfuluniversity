<?php

namespace App\Http\Controllers;

use App\Enums\TenantPermission;
use App\Models\Student;
use App\Models\Teacher;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class StudentServicesStaffController extends Controller
{
    public function show(int $studentId): Response
    {
        /** @var User $user */
        $user = Auth::user();
        $tenantId = $user->tenant_id;

        $student = Student::query()
            ->where('tenant_id', $tenantId)
            ->findOrFail($studentId);

        $sections = DB::table('enrollments as e')
            ->join('course_sections as cs', function ($join) use ($tenantId) {
                $join->on('cs.id', '=', 'e.course_section_id')
                    ->where('cs.tenant_id', '=', $tenantId);
            })
            ->join('courses as c', function ($join) use ($tenantId) {
                $join->on('c.course_id', '=', 'cs.course_id')
                    ->where('c.tenant_id', '=', $tenantId);
            })
            ->where('e.tenant_id', $tenantId)
            ->where('e.student_id', $studentId)
            ->whereIn('e.enrollment_status', ['enrolled', 'completed'])
            ->orderBy('c.course_name')
            ->get(['cs.id', 'c.course_name', 'cs.section_name'])
            ->map(fn (object $section): array => [
                'id' => (int) $section->id,
                'label' => trim($section->course_name.' '.($section->section_name ?? '')),
            ]);

        return Inertia::render('student/services', [
            'student' => [
                'id' => $student->student_id,
                'name' => "{$student->first_name} {$student->last_name}",
                'grade' => $student->grade,
            ],
            'sections' => $sections,
            'advisors' => DB::table('teachers')
                ->where('tenant_id', $tenantId)
                ->orderBy('last_name')
                ->get(['teacher_id', 'first_name', 'last_name', 'subject'])
                ->map(fn (object $advisor): array => [
                    'id' => (int) $advisor->teacher_id,
                    'name' => trim("{$advisor->first_name} {$advisor->last_name}"),
                    'subject' => $advisor->subject,
                ]),
            'holds' => DB::table('student_holds')
                ->where('tenant_id', $tenantId)
                ->where('student_id', $studentId)
                ->orderByDesc('created_at')
                ->get(['id', 'type', 'title', 'severity', 'due_at', 'resolved_at']),
            'documents' => DB::table('student_document_requests')
                ->where('tenant_id', $tenantId)
                ->where('student_id', $studentId)
                ->orderByDesc('requested_at')
                ->get(['id', 'document_type', 'status', 'requested_at', 'fulfilled_at']),
            'attendance' => DB::table('student_attendance')
                ->where('tenant_id', $tenantId)
                ->where('student_id', $studentId)
                ->orderByDesc('recorded_on')
                ->limit(30)
                ->get(['id', 'course_section_id', 'recorded_on', 'status', 'minutes_late']),
            'advising' => DB::table('student_advising_requests')
                ->where('tenant_id', $tenantId)
                ->where('student_id', $studentId)
                ->orderByDesc('created_at')
                ->get(['id', 'topic', 'status', 'preferred_at', 'scheduled_at', 'advisor_teacher_id']),
            'support' => DB::table('student_support_requests')
                ->where('tenant_id', $tenantId)
                ->where('student_id', $studentId)
                ->orderByDesc('created_at')
                ->get(['id', 'category', 'subject', 'status', 'response']),
            // Financial data is never exposed to academic-only staff, even
            // though the services page itself is available to teachers.
            'awards' => $user->hasTenantPermission(TenantPermission::ViewFinancialAid)
                ? DB::table('student_financial_awards')
                    ->where('tenant_id', $tenantId)
                    ->where('student_id', $studentId)
                    ->orderByDesc('awarded_at')
                    ->get(['id', 'award_type', 'title', 'status', 'amount_cents'])
                : [],
            'plans' => $user->hasTenantPermission(TenantPermission::ViewPaymentPlans)
                ? DB::table('student_payment_plans')
                    ->where('tenant_id', $tenantId)
                    ->where('student_id', $studentId)
                    ->orderByDesc('starts_at')
                    ->get(['id', 'title', 'status', 'total_cents', 'installments_count', 'next_due_at'])
                : [],
        ]);
    }

    public function storeHold(Request $request, int $studentId): RedirectResponse
    {
        $tenantId = Auth::user()->tenant_id;
        $this->assertStudent($tenantId, $studentId);

        $data = $request->validate([
            'type' => ['required', 'string', 'max:40'],
            'title' => ['required', 'string', 'max:160'],
            'details' => ['nullable', 'string', 'max:5000'],
            'severity' => ['required', Rule::in(['info', 'warning', 'blocking'])],
            'resolution_steps' => ['nullable', 'string', 'max:5000'],
            'due_at' => ['nullable', 'date'],
        ]);

        DB::table('student_holds')->insert([
            'tenant_id' => $tenantId,
            'student_id' => $studentId,
            ...$data,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return back()->with('success', 'Student hold added.');
    }

    public function resolveHold(int $studentId, int $holdId): RedirectResponse
    {
        $tenantId = Auth::user()->tenant_id;
        $this->assertStudent($tenantId, $studentId);

        $updated = DB::table('student_holds')
            ->where('tenant_id', $tenantId)
            ->where('student_id', $studentId)
            ->where('id', $holdId)
            ->update(['resolved_at' => now(), 'updated_at' => now()]);

        abort_unless($updated > 0, 404);

        return back()->with('success', 'Hold marked as resolved.');
    }

    public function updateDocumentRequest(Request $request, int $studentId, int $documentId): RedirectResponse
    {
        $tenantId = Auth::user()->tenant_id;
        $this->assertStudent($tenantId, $studentId);

        $data = $request->validate([
            'status' => ['required', Rule::in(['requested', 'processing', 'ready', 'fulfilled', 'declined'])],
            'notes' => ['nullable', 'string', 'max:2000'],
        ]);

        $updated = DB::table('student_document_requests')
            ->where('tenant_id', $tenantId)
            ->where('student_id', $studentId)
            ->where('id', $documentId)
            ->update([
                'status' => $data['status'],
                'notes' => $data['notes'] ?? null,
                'fulfilled_at' => in_array($data['status'], ['fulfilled', 'ready'], true) ? now() : null,
                'updated_at' => now(),
            ]);

        abort_unless($updated > 0, 404);

        return back()->with('success', 'Document request updated.');
    }

    public function storeAttendance(Request $request, int $studentId): RedirectResponse
    {
        /** @var User $user */
        $user = Auth::user();
        $tenantId = $user->tenant_id;
        $this->assertStudent($tenantId, $studentId);

        $data = $request->validate([
            'course_section_id' => [
                'required',
                'integer',
                Rule::exists('course_sections', 'id')->where('tenant_id', $tenantId),
            ],
            'recorded_on' => ['required', 'date'],
            'status' => ['required', Rule::in(['present', 'absent', 'late', 'excused'])],
            'minutes_late' => ['nullable', 'integer', 'min:0', 'max:600', 'required_if:status,late'],
            'notes' => ['nullable', 'string', 'max:2000'],
        ]);

        if (! $user->hasTenantPermission(TenantPermission::ManageUsers)) {
            $teacher = Teacher::query()
                ->where('tenant_id', $tenantId)
                ->where('user_id', $user->id)
                ->firstOrFail();
            $isAssigned = DB::table('course_sections')
                ->where('tenant_id', $tenantId)
                ->where('id', $data['course_section_id'])
                ->where('teacher_id', $teacher->teacher_id)
                ->exists();
            abort_unless($isAssigned, 403);
        }

        DB::table('student_attendance')->updateOrInsert(
            [
                'tenant_id' => $tenantId,
                'student_id' => $studentId,
                'course_section_id' => $data['course_section_id'],
                'recorded_on' => $data['recorded_on'],
            ],
            [
                'status' => $data['status'],
                'minutes_late' => $data['status'] === 'late' ? $data['minutes_late'] : null,
                'notes' => $data['notes'] ?? null,
                'updated_at' => now(),
                'created_at' => now(),
            ],
        );

        return back()->with('success', 'Attendance recorded.');
    }

    public function scheduleAdvising(Request $request, int $studentId, int $requestId): RedirectResponse
    {
        /** @var User $user */
        $user = Auth::user();
        $tenantId = $user->tenant_id;
        $this->assertStudent($tenantId, $studentId);

        $data = $request->validate([
            'advisor_teacher_id' => [
                'required',
                'integer',
                Rule::exists('teachers', 'teacher_id')->where('tenant_id', $tenantId),
            ],
            'scheduled_at' => ['required', 'date'],
            'status' => ['required', Rule::in(['scheduled', 'completed', 'cancelled'])],
            'notes' => ['nullable', 'string', 'max:2000'],
        ]);

        if (! $user->hasTenantPermission(TenantPermission::ManageUsers)) {
            $teacher = Teacher::query()
                ->where('tenant_id', $tenantId)
                ->where('user_id', $user->id)
                ->firstOrFail();
            abort_unless((int) $data['advisor_teacher_id'] === $teacher->teacher_id, 403);
        }

        $updated = DB::table('student_advising_requests')
            ->where('tenant_id', $tenantId)
            ->where('student_id', $studentId)
            ->where('id', $requestId)
            ->update([
                'advisor_teacher_id' => $data['advisor_teacher_id'],
                'scheduled_at' => $data['scheduled_at'],
                'status' => $data['status'],
                'notes' => $data['notes'] ?? null,
                'updated_at' => now(),
            ]);

        abort_unless($updated > 0, 404);

        return back()->with('success', 'Advising appointment updated.');
    }

    public function respondSupport(Request $request, int $studentId, int $requestId): RedirectResponse
    {
        $tenantId = Auth::user()->tenant_id;
        $this->assertStudent($tenantId, $studentId);

        $data = $request->validate([
            'status' => ['required', Rule::in(['open', 'in_progress', 'resolved', 'closed'])],
            'response' => ['nullable', 'string', 'max:5000'],
        ]);

        $updated = DB::table('student_support_requests')
            ->where('tenant_id', $tenantId)
            ->where('student_id', $studentId)
            ->where('id', $requestId)
            ->update([
                'status' => $data['status'],
                'response' => $data['response'] ?? null,
                'updated_at' => now(),
            ]);

        abort_unless($updated > 0, 404);

        return back()->with('success', 'Support request updated.');
    }

    public function storeAward(Request $request, int $studentId): RedirectResponse
    {
        $tenantId = Auth::user()->tenant_id;
        $this->assertStudent($tenantId, $studentId);

        $data = $request->validate([
            'award_type' => ['required', Rule::in(['grant', 'scholarship', 'loan'])],
            'title' => ['required', 'string', 'max:160'],
            'status' => ['required', Rule::in(['pending', 'approved', 'declined', 'disbursed'])],
            'amount' => ['required', 'numeric', 'decimal:0,2', 'min:0', 'max:10000000'],
            'requirements' => ['nullable', 'string', 'max:5000'],
            'awarded_at' => ['nullable', 'date'],
            'disbursed_at' => ['nullable', 'date'],
        ]);

        DB::table('student_financial_awards')->insert([
            'tenant_id' => $tenantId,
            'student_id' => $studentId,
            'award_type' => $data['award_type'],
            'title' => $data['title'],
            'status' => $data['status'],
            'amount_cents' => (int) round((float) $data['amount'] * 100),
            'requirements' => $data['requirements'] ?? null,
            'awarded_at' => $data['awarded_at'] ?? null,
            'disbursed_at' => $data['disbursed_at'] ?? null,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return back()->with('success', 'Financial award added.');
    }

    public function storePaymentPlan(Request $request, int $studentId): RedirectResponse
    {
        $tenantId = Auth::user()->tenant_id;
        $this->assertStudent($tenantId, $studentId);

        $data = $request->validate([
            'title' => ['required', 'string', 'max:160'],
            'status' => ['required', Rule::in(['active', 'completed', 'cancelled'])],
            'total' => ['required', 'numeric', 'decimal:0,2', 'min:0.01', 'max:10000000'],
            'installments_count' => ['required', 'integer', 'min:1', 'max:60'],
            'starts_at' => ['nullable', 'date'],
            'next_due_at' => ['nullable', 'date'],
        ]);

        $totalCents = (int) round((float) $data['total'] * 100);

        DB::table('student_payment_plans')->insert([
            'tenant_id' => $tenantId,
            'student_id' => $studentId,
            'title' => $data['title'],
            'status' => $data['status'],
            'total_cents' => $totalCents,
            'installment_cents' => (int) ceil($totalCents / $data['installments_count']),
            'installments_count' => $data['installments_count'],
            'paid_installments' => 0,
            'starts_at' => $data['starts_at'] ?? null,
            'next_due_at' => $data['next_due_at'] ?? null,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return back()->with('success', 'Payment plan added.');
    }

    private function assertStudent(int $tenantId, int $studentId): void
    {
        abort_unless(
            Student::query()->where('tenant_id', $tenantId)->where('student_id', $studentId)->exists(),
            404,
        );
    }
}
