<?php

namespace App\Http\Controllers;

use App\Models\Enrollment;
use App\Models\Student;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class StudentCourseworkController extends Controller
{
    /**
     * Coursework for the authenticated student, or for a specific student
     * when inspected by a teacher/administrator.
     *
     * tenant_id is taken from the authenticated user and applied to the
     * student profile, the enrollment list, every joined table and the
     * submission lookup. Staff views are read-only and no financial data is
     * loaded. Uploads go through assignments.submit, which applies the same
     * tenant + enrollment checks before storing a file.
     */
    public function index(?int $studentId = null): Response|RedirectResponse
    {
        /** @var User $user */
        $user = Auth::user();
        $isStaffView = $studentId !== null;

        abort_if($isStaffView && ! $user->hasTenantPermission('students.view'), 403);

        $student = $isStaffView
            ? Student::query()
                ->where('tenant_id', $user->tenant_id)
                ->where('student_id', $studentId)
                ->first()
            : $user->studentProfile();

        if (! $student) {
            abort_if($isStaffView, 404);

            return redirect()->route('my-classes.index')->withErrors([
                'student' => 'Your account is not linked to a student profile. Please contact your school administrator.',
            ]);
        }

        $enrollmentStatuses = Enrollment::query()
            ->where('tenant_id', $user->tenant_id)
            ->where('student_id', $student->student_id)
            ->whereIn('enrollment_status', ['enrolled', 'completed'])
            ->whereNotNull('course_section_id')
            ->get()
            ->mapWithKeys(fn (Enrollment $enrollment) => [
                $enrollment->course_section_id => $enrollment->enrollment_status,
            ]);
        $sectionIds = $enrollmentStatuses->keys();

        $assignments = DB::table('assignments as a')
            ->join('course_sections as cs', function ($join) use ($user) {
                $join->on('cs.id', '=', 'a.course_section_id')
                    ->where('cs.tenant_id', '=', $user->tenant_id);
            })
            ->join('courses as c', function ($join) use ($user) {
                $join->on('c.course_id', '=', 'cs.course_id')
                    ->where('c.tenant_id', '=', $user->tenant_id);
            })
            ->leftJoin('assignment_submissions as sub', function ($join) use ($student, $user) {
                $join->on('sub.assignment_id', '=', 'a.id')
                    ->where('sub.tenant_id', '=', $user->tenant_id)
                    ->where('sub.student_id', '=', $student->student_id);
            })
            ->where('a.tenant_id', $user->tenant_id)
            ->whereIn('a.course_section_id', $sectionIds)
            ->orderBy('a.due_at')
            ->get([
                'a.id',
                'a.course_section_id',
                'a.title',
                'a.description',
                'a.due_at',
                'a.points_possible',
                'a.weight_percent',
                'c.course_name',
                'sub.id as submission_id',
                'sub.response',
                'sub.file_path',
                'sub.score',
                'sub.teacher_feedback',
                'sub.submitted_at',
            ])
            ->map(fn (object $assignment): array => [
                'id' => (int) $assignment->id,
                'course' => $assignment->course_name,
                'status' => $enrollmentStatuses->get($assignment->course_section_id),
                'title' => $assignment->title,
                'description' => $assignment->description,
                'due_at' => $assignment->due_at,
                'points_possible' => (float) $assignment->points_possible,
                'weight_percent' => (float) $assignment->weight_percent,
                'submission_id' => $assignment->submission_id === null ? null : (int) $assignment->submission_id,
                'response' => $assignment->response === null ? null : Crypt::decryptString($assignment->response),
                'has_file' => $assignment->file_path !== null,
                'score' => $assignment->score === null ? null : (float) $assignment->score,
                'feedback' => $assignment->teacher_feedback === null
                    ? null
                    : Crypt::decryptString($assignment->teacher_feedback),
                'submitted_at' => $assignment->submitted_at,
                'can_submit' => ! $isStaffView
                    && $assignment->score === null
                    && $enrollmentStatuses->get($assignment->course_section_id) === 'enrolled',
            ]);

        return Inertia::render('student-portal/coursework', [
            'student' => [
                'id' => (int) $student->student_id,
                'name' => "{$student->first_name} {$student->last_name}",
                'grade' => $student->grade,
            ],
            'is_staff_view' => $isStaffView,
            'assignments' => $assignments,
        ]);
    }
}
