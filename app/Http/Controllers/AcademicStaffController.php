<?php

namespace App\Http\Controllers;

use App\Models\CourseSection;
use App\Models\Student;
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

class AcademicStaffController extends Controller
{
    public function gradebook(): Response
    {
        /** @var User $user */
        $user = Auth::user();
        $teacher = Teacher::query()
            ->where('tenant_id', $user->tenant_id)
            ->where('user_id', $user->id)
            ->first();

        $sections = CourseSection::query()
            ->where('tenant_id', $user->tenant_id)
            ->when(
                ! $user->hasTenantPermission('users.manage'),
                fn ($query) => $query->where('teacher_id', $teacher?->teacher_id ?? 0),
            )
            ->with([
                'course' => fn ($query) => $query->where('tenant_id', $user->tenant_id)
                    ->select('course_id', 'course_name'),
                'academicTerm' => fn ($query) => $query->where('tenant_id', $user->tenant_id)
                    ->select('id', 'name'),
            ])
            ->orderByDesc('academic_term_id')
            ->get();

        $assignments = DB::table('assignments as a')
            ->join('course_sections as cs', function ($join) use ($user, $teacher) {
                $join->on('cs.id', '=', 'a.course_section_id')
                    ->where('cs.tenant_id', '=', $user->tenant_id);
                if (! $user->hasTenantPermission('users.manage')) {
                    $join->where('cs.teacher_id', '=', $teacher?->teacher_id ?? 0);
                }
            })
            ->join('courses as c', function ($join) use ($user) {
                $join->on('c.course_id', '=', 'cs.course_id')
                    ->where('c.tenant_id', '=', $user->tenant_id);
            })
            ->where('a.tenant_id', $user->tenant_id)
            ->orderBy('a.due_at')
            ->get([
                'a.id',
                'a.course_section_id',
                'a.title',
                'a.due_at',
                'a.points_possible',
                'a.weight_percent',
                'cs.section_name',
                'c.course_name',
            ]);

        $submissions = DB::table('assignment_submissions as sub')
            ->join('assignments as a', function ($join) use ($user) {
                $join->on('a.id', '=', 'sub.assignment_id')
                    ->where('a.tenant_id', '=', $user->tenant_id);
            })
            ->join('course_sections as cs', function ($join) use ($user, $teacher) {
                $join->on('cs.id', '=', 'a.course_section_id')
                    ->where('cs.tenant_id', '=', $user->tenant_id);
                if (! $user->hasTenantPermission('users.manage')) {
                    $join->where('cs.teacher_id', '=', $teacher?->teacher_id ?? 0);
                }
            })
            ->join('students as s', function ($join) use ($user) {
                $join->on('s.student_id', '=', 'sub.student_id')
                    ->where('s.tenant_id', '=', $user->tenant_id);
            })
            ->where('sub.tenant_id', $user->tenant_id)
            ->orderByDesc('sub.submitted_at')
            ->get([
                'sub.id',
                'sub.assignment_id',
                'sub.score',
                'sub.response',
                'sub.teacher_feedback',
                'sub.submitted_at',
                'sub.file_path',
                'a.title as assignment_title',
                'a.points_possible',
                'cs.course_id',
                's.first_name',
                's.last_name',
            ]);

        return Inertia::render('academic/gradebook', [
            'sections' => $sections->map(fn (CourseSection $section) => [
                'id' => $section->id,
                'course' => $section->course?->course_name ?? 'Course',
                'term' => $section->academicTerm?->name ?? 'Term',
                'section' => $section->section_name,
            ]),
            'assignments' => $assignments->map(fn (object $assignment) => [
                'id' => (int) $assignment->id,
                'section_id' => (int) $assignment->course_section_id,
                'course' => $assignment->course_name,
                'title' => $assignment->title,
                'due_at' => $assignment->due_at,
                'points_possible' => (float) $assignment->points_possible,
                'weight_percent' => (float) $assignment->weight_percent,
            ]),
            'submissions' => $submissions->map(fn (object $submission) => [
                'id' => (int) $submission->id,
                'assignment_id' => (int) $submission->assignment_id,
                'title' => $submission->assignment_title,
                'student' => trim($submission->first_name.' '.$submission->last_name),
                'response' => $submission->response === null
                    ? null
                    : Crypt::decryptString($submission->response),
                'submitted_at' => $submission->submitted_at,
                'has_file' => $submission->file_path !== null,
                'score' => $submission->score === null ? null : (float) $submission->score,
                'points_possible' => (float) $submission->points_possible,
                'feedback' => $submission->teacher_feedback === null
                    ? null
                    : Crypt::decryptString($submission->teacher_feedback),
            ]),
            'commentBank' => DB::table('grade_comment_banks')
                ->where('tenant_id', $user->tenant_id)
                ->when(
                    ! $user->hasTenantPermission('users.manage'),
                    fn ($query) => $query->where('created_by', $user->id),
                )
                ->orderBy('title')
                ->get(['id', 'title', 'body']),
        ]);
    }

    public function storeComment(Request $request): RedirectResponse
    {
        /** @var User $user */
        $user = Auth::user();
        $data = $request->validate([
            'title' => ['required', 'string', 'max:80'],
            'body' => ['required', 'string', 'max:2000'],
        ]);
        DB::table('grade_comment_banks')->insert([
            'tenant_id' => $user->tenant_id,
            'created_by' => $user->id,
            ...$data,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return back()->with('success', 'Feedback comment saved to your comment bank.');
    }

    public function storeAssignment(Request $request, int $sectionId): RedirectResponse
    {
        /** @var User $user */
        $user = Auth::user();
        $section = $this->managedSection($sectionId, $user);
        $data = $request->validate([
            'title' => ['required', 'string', 'max:160'],
            'description' => ['nullable', 'string', 'max:10000'],
            'due_at' => ['nullable', 'date'],
            'points_possible' => ['required', 'numeric', 'gt:0', 'max:100000'],
            'weight_percent' => ['required', 'numeric', 'gt:0', 'max:100'],
        ]);

        DB::table('assignments')->insert([
            ...$data,
            'tenant_id' => $user->tenant_id,
            'course_section_id' => $section->id,
            'created_by' => $user->id,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return back()->with('success', 'Assignment published to your class.');
    }

    public function storeResource(Request $request, int $sectionId): RedirectResponse
    {
        /** @var User $user */
        $user = Auth::user();
        $section = $this->managedSection($sectionId, $user);
        $data = $request->validate([
            'title' => ['required', 'string', 'max:160'],
            'resource_type' => ['required', 'string', 'max:40'],
            'file' => ['nullable', 'file', 'max:51200', 'mimes:pdf,doc,docx,ppt,pptx,xls,xlsx,txt,jpg,jpeg,png,mp4', 'required_without:external_url'],
            'external_url' => ['nullable', 'url:https', 'max:2048', 'required_without:file'],
        ]);

        $path = null;
        if ($request->hasFile('file')) {
            $path = Storage::disk('local')->putFile('course-resources', $request->file('file'));
            if ($path === false) {
                throw new \RuntimeException('The course resource could not be stored.');
            }
        }

        DB::table('course_resources')->insert([
            'tenant_id' => $user->tenant_id,
            'course_section_id' => $section->id,
            'uploaded_by' => $user->id,
            'title' => $data['title'],
            'resource_type' => $data['resource_type'],
            'file_path' => $path,
            'external_url' => isset($data['external_url'])
                ? Crypt::encryptString($data['external_url'])
                : null,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return back()->with('success', 'Learning resource shared with the class.');
    }

    public function gradeSubmission(Request $request, int $submissionId): RedirectResponse
    {
        /** @var User $user */
        $user = Auth::user();
        $submission = DB::table('assignment_submissions as sub')
            ->join('assignments as a', function ($join) use ($user) {
                $join->on('a.id', '=', 'sub.assignment_id')
                    ->where('a.tenant_id', '=', $user->tenant_id);
            })
            ->join('course_sections as cs', function ($join) use ($user) {
                $join->on('cs.id', '=', 'a.course_section_id')
                    ->where('cs.tenant_id', '=', $user->tenant_id);
            })
            ->where('sub.tenant_id', $user->tenant_id)
            ->where('sub.id', $submissionId)
            ->select(['sub.id', 'a.points_possible', 'cs.id as section_id'])
            ->first();
        abort_if($submission === null, 404);
        $this->managedSection((int) $submission->section_id, $user);

        $data = $request->validate([
            'score' => ['required', 'numeric', 'min:0', 'max:'.$submission->points_possible],
            'teacher_feedback' => ['nullable', 'string', 'max:10000'],
        ]);
        DB::table('assignment_submissions')
            ->where('tenant_id', $user->tenant_id)
            ->where('id', $submissionId)
            ->update([
                'score' => $data['score'],
                'teacher_feedback' => filled($data['teacher_feedback'] ?? null)
                    ? Crypt::encryptString($data['teacher_feedback'])
                    : null,
                'updated_at' => now(),
            ]);

        return back()->with('success', 'Grade and feedback saved.');
    }

    public function downloadSubmission(int $submissionId)
    {
        /** @var User $user */
        $user = Auth::user();
        $record = DB::table('assignment_submissions as sub')
            ->join('assignments as a', function ($join) use ($user) {
                $join->on('a.id', '=', 'sub.assignment_id')
                    ->where('a.tenant_id', '=', $user->tenant_id);
            })
            ->join('course_sections as cs', function ($join) use ($user) {
                $join->on('cs.id', '=', 'a.course_section_id')
                    ->where('cs.tenant_id', '=', $user->tenant_id);
            })
            ->where('sub.tenant_id', $user->tenant_id)
            ->where('sub.id', $submissionId)
            ->select(['sub.file_path', 'sub.student_id', 'cs.id as section_id'])
            ->first();
        abort_if($record === null || $record->file_path === null, 404);

        $student = Student::query()
            ->where('tenant_id', $user->tenant_id)
            ->where('user_id', $user->id)
            ->first();
        $teacher = Teacher::query()
            ->where('tenant_id', $user->tenant_id)
            ->where('user_id', $user->id)
            ->first();
        $isEnrolledStudent = $student && (int) $record->student_id === $student->student_id;
        $isAssignedTeacher = $teacher && CourseSection::query()
            ->where('tenant_id', $user->tenant_id)
            ->whereKey($record->section_id)
            ->where('teacher_id', $teacher->teacher_id)
            ->exists();
        abort_unless(
            $isEnrolledStudent || $isAssignedTeacher || $user->hasTenantPermission('users.manage'),
            403,
        );
        abort_unless(Storage::disk('local')->exists($record->file_path), 404);

        return Storage::disk('local')->download($record->file_path, basename($record->file_path));
    }

    private function managedSection(int $sectionId, User $user): CourseSection
    {
        $section = CourseSection::query()
            ->where('tenant_id', $user->tenant_id)
            ->findOrFail($sectionId);

        if (! $user->hasTenantPermission('users.manage')) {
            $teacher = Teacher::query()
                ->where('tenant_id', $user->tenant_id)
                ->where('user_id', $user->id)
                ->first();
            abort_unless($teacher && $section->teacher_id === $teacher->teacher_id, 403);
        }

        return $section;
    }
}
