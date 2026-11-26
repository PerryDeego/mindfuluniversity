<?php

namespace App\Http\Controllers;

use App\Models\Enrollment;
use App\Models\Student;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class StudentProgressController extends Controller
{
    /**
     * Academic progress for the authenticated student, or for a specific
     * student when viewed by a teacher/administrator.
     *
     * Every lookup is anchored to the authenticated user's tenant_id. The
     * student profile is either linked by (tenant_id, user_id) or resolved by
     * (tenant_id, student_id), and all related enrollments, courses,
     * submissions and grading scales are filtered by the same tenant_id.
     * No financial data is loaded here.
     */
    public function index(?int $studentId = null): Response|RedirectResponse
    {
        /** @var User $user */
        $user = Auth::user();

        // Only staff with students.view (teachers/admins) may inspect another
        // student's record; a student can only ever see their own progress.
        abort_if($studentId !== null && ! $user->hasTenantPermission('students.view'), 403);

        $student = $studentId === null
            ? $user->studentProfile()
            : Student::query()
                ->where('tenant_id', $user->tenant_id)
                ->where('student_id', $studentId)
                ->first();

        if (! $student) {
            abort_if($studentId !== null, 404);

            return redirect()->route('my-classes.index')->withErrors([
                'student' => 'Your account is not linked to a student profile. Please contact your school administrator.',
            ]);
        }

        $enrollments = Enrollment::query()
            ->where('tenant_id', $user->tenant_id)
            ->where('student_id', $student->student_id)
            ->whereIn('enrollment_status', ['enrolled', 'completed'])
            ->whereNotNull('course_section_id')
            ->with([
                'courseSection' => fn ($query) => $query->where('tenant_id', $user->tenant_id),
                'courseSection.course' => fn ($query) => $query->where('tenant_id', $user->tenant_id),
                'courseSection.academicTerm' => fn ($query) => $query->where('tenant_id', $user->tenant_id),
            ])
            ->get();

        $sectionIds = $enrollments->pluck('course_section_id');

        $averages = DB::table('assignments as a')
            ->join('assignment_submissions as sub', function ($join) use ($student, $user) {
                $join->on('sub.assignment_id', '=', 'a.id')
                    ->where('sub.tenant_id', '=', $user->tenant_id)
                    ->where('sub.student_id', '=', $student->student_id)
                    ->whereNotNull('sub.score');
            })
            ->where('a.tenant_id', $user->tenant_id)
            ->whereIn('a.course_section_id', $sectionIds)
            ->groupBy('a.course_section_id')
            ->select('a.course_section_id')
            ->selectRaw('SUM(((sub.score * 1.0) / NULLIF(a.points_possible, 0)) * (a.weight_percent * 1.0)) / NULLIF(SUM(a.weight_percent * 1.0), 0) * 100 as average')
            ->get()
            ->keyBy('course_section_id');

        $scale = DB::table('tenant_grading_scales')
            ->where('tenant_id', $user->tenant_id)
            ->orderByDesc('minimum_percent')
            ->get();

        $fallbackGrade = $scale->last();
        $courses = $enrollments->map(function (Enrollment $enrollment) use ($averages, $scale, $fallbackGrade): array {
            $section = $enrollment->courseSection;
            $average = isset($averages[$section->id])
                ? round((float) $averages[$section->id]->average, 2)
                : null;
            $grade = $average === null
                ? null
                : $scale->first(fn (object $entry) => $average >= (float) $entry->minimum_percent);

            return [
                'section_id' => (int) $section->id,
                'course' => $section->course->course_name ?? 'Course',
                'term' => $section->academicTerm->name ?? 'Term',
                'credits' => (float) ($section->course->credit_hours ?? 3),
                'status' => $enrollment->enrollment_status,
                'average' => $average,
                'letter' => $grade !== null
                    ? $grade->letter_grade
                    : ($average === null || $fallbackGrade === null ? null : $fallbackGrade->letter_grade),
                'gpa_points' => (float) ($grade->gpa_points ?? $fallbackGrade->gpa_points ?? 0),
            ];
        })->values();

        $completed = $courses->where('status', 'completed');
        $inProgress = $courses->where('status', 'enrolled');
        $graded = $courses->filter(fn (array $course) => $course['average'] !== null);
        $gpaCredits = (float) $graded->sum('credits');
        $gpa = $gpaCredits > 0
            ? round($graded->sum(fn (array $course) => $course['credits'] * $course['gpa_points']) / $gpaCredits, 2)
            : null;
        $requiredCredits = (int) DB::table('tenants')
            ->where('tenant_id', $user->tenant_id)
            ->value('graduation_credits_required');

        return Inertia::render('student-portal/progress', [
            'school' => DB::table('tenants')->where('tenant_id', $user->tenant_id)->value('school_name'),
            'student' => [
                'id' => (int) $student->student_id,
                'name' => "{$student->first_name} {$student->last_name}",
                'grade' => $student->grade,
            ],
            'is_staff_view' => $studentId !== null,
            'summary' => [
                'completed_courses' => $completed->count(),
                'completed_credits' => (float) $completed->sum('credits'),
                'required_credits' => $requiredCredits,
                'remaining_credits' => max(0, $requiredCredits - (float) $completed->sum('credits')),
                'in_progress_courses' => $inProgress->count(),
                'in_progress_credits' => (float) $inProgress->sum('credits'),
                'gpa' => $gpa,
            ],
            'courses' => $courses,
        ]);
    }
}
