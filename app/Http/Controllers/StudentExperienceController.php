<?php

namespace App\Http\Controllers;

use App\Enums\TenantPermission;
use App\Models\Enrollment;
use App\Models\Teacher;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class StudentExperienceController extends Controller
{
    public function index(): Response|RedirectResponse
    {
        /** @var User $user */
        $user = Auth::user();
        $student = $user->studentProfile();

        if (! $student) {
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
                'courseSection.teacher' => fn ($query) => $query->where('tenant_id', $user->tenant_id),
                'courseSection.academicTerm' => fn ($query) => $query->where('tenant_id', $user->tenant_id),
            ])
            ->get();
        $sections = $enrollments->pluck('courseSection')->filter();
        $currentSections = $enrollments
            ->where('enrollment_status', 'enrolled')
            ->pluck('courseSection')
            ->filter();
        $sectionIds = $sections->pluck('id');

        $canViewGrades = $user->hasTenantPermission(TenantPermission::ViewGrades);
        $canViewAssignments = $user->hasTenantPermission(TenantPermission::ViewAssignments);
        $canViewSchedule = $user->hasTenantPermission(TenantPermission::ViewSchedule);
        $canViewResources = $user->hasTenantPermission(TenantPermission::ViewResources);
        $canViewCommunications = $user->hasTenantPermission(TenantPermission::ViewCommunications);
        $canViewTuition = $user->hasTenantPermission(TenantPermission::ViewTuition);

        $assignments = collect();
        if ($canViewAssignments) {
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
                        ->where('sub.student_id', '=', $student->student_id)
                        ->where('sub.tenant_id', '=', $user->tenant_id);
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
                ]);
        }

        $gradeBySection = collect();
        $gradeScale = collect();
        $grades = collect();
        $completedCredits = 0.0;
        $gpa = null;

        if ($canViewGrades) {
            $gradeBySection = $assignments
                ->whereNotNull('score')
                ->groupBy('course_section_id')
                ->map(function ($items): ?float {
                    $weight = $items->sum(fn ($item) => (float) $item->weight_percent);
                    if ($weight <= 0) {
                        return null;
                    }

                    return round($items->sum(
                        fn ($item) => (float) $item->score / max((float) $item->points_possible, 1)
                            * (float) $item->weight_percent,
                    ) / $weight * 100, 2);
                });

            $gradeScale = DB::table('tenant_grading_scales')
                ->where('tenant_id', $user->tenant_id)
                ->orderByDesc('minimum_percent')
                ->get();
            $grades = $sections->map(function ($section) use ($gradeBySection, $gradeScale, $enrollments): array {
                $course = $section->course;
                $term = $section->academicTerm;
                $average = $gradeBySection->get($section->id);
                $scaleEntry = $average === null
                    ? null
                    : $gradeScale->first(fn ($entry) => $average >= (float) $entry->minimum_percent);
                $fallbackScaleEntry = $gradeScale->last();
                $fallbackLetter = $fallbackScaleEntry === null ? null : $fallbackScaleEntry->letter_grade;
                $fallbackGpaPoints = $fallbackScaleEntry === null ? 0.0 : (float) $fallbackScaleEntry->gpa_points;

                return [
                    'section_id' => $section->id,
                    'course' => $course->course_name,
                    'term' => $term->name,
                    'credits' => (float) $course->credit_hours,
                    'average' => $average,
                    'letter' => $scaleEntry === null
                        ? ($average === null ? null : $fallbackLetter)
                        : $scaleEntry->letter_grade,
                    'gpa_points' => $scaleEntry === null
                        ? $fallbackGpaPoints
                        : (float) $scaleEntry->gpa_points,
                    'status' => $enrollments->firstWhere('course_section_id', $section->id)?->enrollment_status,
                ];
            });

            $completedCredits = (float) $grades->where('status', 'completed')->sum('credits');
            $gradedCourses = $grades->filter(fn (array $grade) => $grade['average'] !== null);
            $gpaCredits = (float) $gradedCourses->sum('credits');
            $gpa = $gpaCredits > 0
                ? round($gradedCourses->sum(fn (array $grade) => $grade['credits'] * $grade['gpa_points']) / $gpaCredits, 2)
                : null;
        }

        $requiredCredits = (int) DB::table('tenants')
            ->where('tenant_id', $user->tenant_id)
            ->value('graduation_credits_required');

        $resources = collect();
        if ($canViewResources) {
            $resources = DB::table('course_resources as r')
                ->join('course_sections as cs', function ($join) use ($user) {
                    $join->on('cs.id', '=', 'r.course_section_id')
                        ->where('cs.tenant_id', '=', $user->tenant_id);
                })
                ->where('r.tenant_id', $user->tenant_id)
                ->whereIn('r.course_section_id', $sectionIds)
                ->orderBy('r.title')
                ->get(['r.id', 'r.title', 'r.resource_type', 'r.external_url', 'r.course_section_id']);
        }

        $invoices = [];
        if ($canViewTuition) {
            $payments = DB::table('student_payments')
                ->where('tenant_id', $user->tenant_id)
                ->select('invoice_id')
                ->selectRaw('SUM(amount_cents) as paid_cents')
                ->groupBy('invoice_id');
            $invoices = DB::table('student_invoices as i')
                ->leftJoinSub($payments, 'p', fn ($join) => $join->on('p.invoice_id', '=', 'i.id'))
                ->where('i.tenant_id', $user->tenant_id)
                ->where('i.student_id', $student->student_id)
                ->orderBy('i.due_at')
                ->select([
                    'i.invoice_number',
                    'i.description',
                    'i.amount_cents',
                    'i.due_at',
                    'p.paid_cents',
                ])
                ->get()
                ->map(fn ($invoice): array => [
                    'number' => $invoice->invoice_number,
                    'description' => Crypt::decryptString($invoice->description),
                    'amount_cents' => (int) $invoice->amount_cents,
                    'paid_cents' => min((int) ($invoice->paid_cents ?? 0), (int) $invoice->amount_cents),
                    'due_at' => $invoice->due_at,
                ]);
        }

        return Inertia::render('student-portal/experience', [
            'student' => [
                'name' => "{$student->first_name} {$student->last_name}",
                'grade' => $student->grade,
            ],
            'audit' => [
                'completed_credits' => $completedCredits,
                'required_credits' => $requiredCredits,
                'remaining_credits' => max(0, $requiredCredits - $completedCredits),
                'gpa' => $gpa,
            ],
            'grades' => $grades,
            'assignments' => $assignments->map(fn ($assignment): array => [
                'id' => (int) $assignment->id,
                'section_id' => (int) $assignment->course_section_id,
                'course' => $assignment->course_name,
                'title' => $assignment->title,
                'description' => $assignment->description,
                'due_at' => $assignment->due_at,
                'points_possible' => (float) $assignment->points_possible,
                'score' => $assignment->score === null ? null : (float) $assignment->score,
                'feedback' => $assignment->teacher_feedback === null
                    ? null
                    : Crypt::decryptString($assignment->teacher_feedback),
                'submitted_at' => $assignment->submitted_at,
                'has_file' => $assignment->file_path !== null,
                'submission_id' => $assignment->submission_id === null ? null : (int) $assignment->submission_id,
                'response' => $assignment->response === null ? null : Crypt::decryptString($assignment->response),
            ]),
            'schedule' => $canViewSchedule
                ? $currentSections->map(function ($section): array {
                    $scheduleDays = is_array($section->schedule_days) ? $section->schedule_days : [];
                    $examDates = is_array($section->exam_dates) ? $section->exam_dates : [];

                    return [
                        'course' => $section->course->course_name,
                        'teacher' => trim($section->teacher->first_name.' '.$section->teacher->last_name),
                        'term' => $section->academicTerm->name,
                        'days' => $scheduleDays,
                        'start_time' => $section->start_time,
                        'end_time' => $section->end_time,
                        'room' => $section->room_number,
                        'exam_dates' => $examDates,
                    ];
                })
                : [],
            'resources' => $resources->map(fn ($resource): array => [
                'id' => (int) $resource->id,
                'title' => $resource->title,
                'type' => $resource->resource_type,
                'url' => $resource->external_url === null
                    ? null
                    : Crypt::decryptString($resource->external_url),
            ]),
            'campusPosts' => $canViewCommunications
                ? DB::table('campus_posts')
                    ->where('tenant_id', $user->tenant_id)
                    ->whereNotNull('published_at')
                    ->where('published_at', '<=', now())
                    ->where(fn ($query) => $query->whereNull('ends_at')->orWhere('ends_at', '>=', now()))
                    ->orderByDesc('published_at')
                    ->limit(10)
                    ->get(['id', 'type', 'title', 'body', 'starts_at', 'ends_at'])
                : [],
            'invoices' => $invoices,
        ]);
    }

    public function transcript(): Response|RedirectResponse
    {
        /** @var User $user */
        $user = Auth::user();
        $student = $user->studentProfile();

        if (! $student) {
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
                    ->where('sub.student_id', '=', $student->student_id)
                    ->where('sub.tenant_id', '=', $user->tenant_id)
                    ->whereNotNull('sub.score');
            })
            ->where('a.tenant_id', $user->tenant_id)
            ->whereIn('a.course_section_id', $sectionIds)
            ->groupBy('a.course_section_id')
            ->select('a.course_section_id')
            ->selectRaw('SUM((sub.score / a.points_possible) * a.weight_percent) / NULLIF(SUM(a.weight_percent), 0) * 100 as average')
            ->get()
            ->keyBy('course_section_id');
        $scale = DB::table('tenant_grading_scales')
            ->where('tenant_id', $user->tenant_id)
            ->orderByDesc('minimum_percent')
            ->get();
        $rows = $enrollments->map(function (Enrollment $enrollment) use ($averages, $scale): array {
            $section = $enrollment->courseSection;
            $average = isset($averages[$section->id])
                ? round((float) $averages[$section->id]->average, 2)
                : null;
            $grade = $average === null
                ? null
                : $scale->first(fn ($entry) => $average >= (float) $entry->minimum_percent);
            $fallback = $scale->last();
            $fallbackLetter = $fallback === null ? null : $fallback->letter_grade;
            $fallbackGpaPoints = $fallback === null ? 0.0 : (float) $fallback->gpa_points;

            return [
                'course' => $section->course->course_name,
                'term' => $section->academicTerm->name,
                'credits' => (float) $section->course->credit_hours,
                'status' => $enrollment->enrollment_status,
                'average' => $average,
                'letter' => $grade === null
                    ? ($average === null ? null : $fallbackLetter)
                    : $grade->letter_grade,
                'gpa_points' => $grade === null ? $fallbackGpaPoints : (float) $grade->gpa_points,
            ];
        });
        $gradedRows = $rows->filter(fn (array $row) => $row['average'] !== null);
        $gpaCredits = (float) $gradedRows->sum('credits');
        $gpa = $gpaCredits > 0
            ? round($gradedRows->sum(fn (array $row) => $row['credits'] * $row['gpa_points']) / $gpaCredits, 2)
            : null;

        return Inertia::render('student-portal/transcript', [
            'school' => DB::table('tenants')->where('tenant_id', $user->tenant_id)->value('school_name'),
            'student' => [
                'name' => "{$student->first_name} {$student->last_name}",
                'grade' => $student->grade,
            ],
            'issued_at' => now()->toDateString(),
            'gpa' => $gpa,
            'rows' => $rows,
        ]);
    }

    public function submit(Request $request, int $assignmentId): RedirectResponse
    {
        /** @var User $user */
        $user = Auth::user();
        $student = $user->studentProfileOrFail();
        $assignment = DB::table('assignments')
            ->where('tenant_id', $user->tenant_id)
            ->where('id', $assignmentId)
            ->first();

        abort_if($assignment === null, 404);
        abort_unless(Enrollment::query()
            ->where('tenant_id', $user->tenant_id)
            ->where('student_id', $student->student_id)
            ->where('course_section_id', $assignment->course_section_id)
            ->where('enrollment_status', 'enrolled')
            ->exists(), 404);

        $validated = $request->validate([
            'response' => ['nullable', 'string', 'max:10000', 'required_without:file'],
            'file' => ['nullable', 'file', 'max:20480', 'mimes:pdf,doc,docx,ppt,pptx,xls,xlsx,txt,jpg,jpeg,png', 'required_without:response'],
        ]);

        $submission = DB::table('assignment_submissions')
            ->where('tenant_id', $user->tenant_id)
            ->where('assignment_id', $assignmentId)
            ->where('student_id', $student->student_id)
            ->first();
        $filePath = $submission?->file_path;

        if ($request->hasFile('file')) {
            $newPath = Storage::disk('local')->putFile('student-submissions', $request->file('file'));
            if ($newPath === false) {
                throw new \RuntimeException('The submission file could not be stored.');
            }
            if ($filePath !== null) {
                Storage::disk('local')->delete($filePath);
            }
            $filePath = $newPath;
        }

        DB::table('assignment_submissions')->updateOrInsert(
            [
                'tenant_id' => $user->tenant_id,
                'assignment_id' => $assignmentId,
                'student_id' => $student->student_id,
            ],
            [
                'response' => filled($validated['response'] ?? null)
                    ? Crypt::encryptString($validated['response'])
                    : null,
                'file_path' => $filePath,
                'submitted_at' => now(),
                'updated_at' => now(),
                'created_at' => $submission === null ? now() : $submission->created_at,
            ],
        );

        return back()->with('success', 'Your assignment has been submitted.');
    }

    public function downloadResource(int $resourceId): RedirectResponse|StreamedResponse
    {
        /** @var User $user */
        $user = Auth::user();
        $resource = DB::table('course_resources')
            ->where('tenant_id', $user->tenant_id)
            ->where('id', $resourceId)
            ->first();

        abort_if($resource === null, 404);
        $student = $user->studentProfile();
        $teacher = Teacher::query()
            ->where('tenant_id', $user->tenant_id)
            ->where('user_id', $user->id)
            ->first();
        $isEnrolled = $student && Enrollment::query()
            ->where('tenant_id', $user->tenant_id)
            ->where('student_id', $student->student_id)
            ->where('course_section_id', $resource->course_section_id)
            ->whereIn('enrollment_status', ['enrolled', 'completed'])
            ->exists();
        $isAssignedTeacher = $teacher && DB::table('course_sections')
            ->where('tenant_id', $user->tenant_id)
            ->where('id', $resource->course_section_id)
            ->where('teacher_id', $teacher->teacher_id)
            ->exists();

        abort_unless(
            $isEnrolled || $isAssignedTeacher || $user->hasTenantPermission('users.manage'),
            403,
        );

        if ($resource->external_url !== null) {
            return redirect()->away(Crypt::decryptString($resource->external_url));
        }

        abort_if($resource->file_path === null || ! Storage::disk('local')->exists($resource->file_path), 404);

        return Storage::disk('local')->download($resource->file_path, basename($resource->file_path));
    }
}
