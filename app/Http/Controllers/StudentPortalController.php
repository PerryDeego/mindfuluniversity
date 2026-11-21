<?php

namespace App\Http\Controllers;

use App\Models\CourseSection;
use App\Models\Enrollment;
use App\Models\Student;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class StudentPortalController extends Controller
{
    public function catalog(): Response
    {
        $user = Auth::user();
        $student = Student::query()
            ->where('tenant_id', $user->tenant_id)
            ->where('user_id', $user->id)
            ->first();

        $now = now();
        $sections = CourseSection::query()
            ->where('tenant_id', $user->tenant_id)
            ->whereHas('academicTerm', fn (Builder $query) => $query
                ->where('tenant_id', $user->tenant_id)
                ->where('is_active', true)
                ->where(fn (Builder $query) => $query
                    ->whereNull('registration_opens_at')
                    ->orWhere('registration_opens_at', '<=', $now))
                ->where(fn (Builder $query) => $query
                    ->whereNull('registration_closes_at')
                    ->orWhere('registration_closes_at', '>=', $now)))
            ->with([
                'course' => fn ($query) => $query->where('tenant_id', $user->tenant_id)
                    ->select('course_id', 'course_name', 'credit_hours'),
                'teacher' => fn ($query) => $query->where('tenant_id', $user->tenant_id)
                    ->select('teacher_id', 'first_name', 'last_name'),
                'academicTerm' => fn ($query) => $query->where('tenant_id', $user->tenant_id)
                    ->select('id', 'name', 'start_date', 'end_date'),
            ])
            ->withCount([
                'enrollments as enrolled_count' => fn (Builder $query) => $query
                    ->where('tenant_id', $user->tenant_id)
                    ->where('enrollment_status', 'enrolled'),
                'enrollments as waitlist_count' => fn (Builder $query) => $query
                    ->where('tenant_id', $user->tenant_id)
                    ->where('enrollment_status', 'waitlisted'),
            ])
            ->orderBy('academic_term_id')
            ->get()
            ->map(function (CourseSection $section) use ($student, $user) {
                $enrollment = $student
                    ? $section->enrollments()
                        ->where('tenant_id', $user->tenant_id)
                        ->where('student_id', $student->student_id)
                        ->whereIn('enrollment_status', ['enrolled', 'waitlisted'])
                        ->first()
                    : null;

                return [
                    'id' => $section->id,
                    'course_name' => $section->course?->course_name,
                    'credit_hours' => (float) ($section->course?->credit_hours ?? 3),
                    'teacher_name' => trim(($section->teacher?->first_name ?? '').' '.($section->teacher?->last_name ?? '')),
                    'term_name' => $section->academicTerm?->name,
                    'term_start_date' => $section->academicTerm?->start_date?->toDateString(),
                    'term_end_date' => $section->academicTerm?->end_date?->toDateString(),
                    'section_name' => $section->section_name,
                    'delivery_mode' => $section->delivery_mode,
                    'schedule_days' => $section->schedule_days ?? [],
                    'start_time' => $section->start_time,
                    'end_time' => $section->end_time,
                    'meeting_url' => $section->meeting_url,
                    'max_capacity' => $section->max_capacity,
                    'enrolled_count' => $section->enrolled_count,
                    'waitlist_count' => $section->waitlist_count,
                    'enrollment_status' => $enrollment?->enrollment_status,
                ];
            });

        return Inertia::render('student-portal/catalog', [
            'student' => $student ? [
                'id' => $student->student_id,
                'name' => "{$student->first_name} {$student->last_name}",
            ] : null,
            'sections' => $sections,
        ]);
    }

    public function myClasses(): Response
    {
        $user = Auth::user();
        $student = Student::query()
            ->where('tenant_id', $user->tenant_id)
            ->where('user_id', $user->id)
            ->first();

        $enrollments = $student
            ? Enrollment::query()
                ->where('tenant_id', $user->tenant_id)
                ->where('student_id', $student->student_id)
                ->whereIn('enrollment_status', ['enrolled', 'waitlisted', 'completed'])
                ->whereNotNull('course_section_id')
                ->with([
                    'courseSection' => fn ($query) => $query->where('tenant_id', $user->tenant_id),
                    'courseSection.course' => fn ($query) => $query->where('tenant_id', $user->tenant_id),
                    'courseSection.teacher' => fn ($query) => $query->where('tenant_id', $user->tenant_id),
                    'courseSection.academicTerm' => fn ($query) => $query->where('tenant_id', $user->tenant_id),
                ])
                ->orderByDesc('created_at')
                ->get()
                ->map(fn (Enrollment $enrollment) => [
                    'id' => $enrollment->enrollment_id,
                    'section_id' => $enrollment->courseSection?->id,
                    'status' => $enrollment->enrollment_status,
                    'course_name' => $enrollment->courseSection?->course?->course_name,
                    'credit_hours' => (float) ($enrollment->courseSection?->course?->credit_hours ?? 3),
                    'teacher_name' => trim(
                        ($enrollment->courseSection?->teacher?->first_name ?? '').' '.
                        ($enrollment->courseSection?->teacher?->last_name ?? ''),
                    ),
                    'term_name' => $enrollment->courseSection?->academicTerm?->name,
                    'delivery_mode' => $enrollment->courseSection?->delivery_mode,
                    'schedule_days' => $enrollment->courseSection?->schedule_days ?? [],
                    'start_time' => $enrollment->courseSection?->start_time,
                    'end_time' => $enrollment->courseSection?->end_time,
                    'meeting_url' => $enrollment->courseSection?->meeting_url,
                ])
            : collect();

        return Inertia::render('student-portal/my-classes', [
            'student' => $student ? [
                'id' => $student->student_id,
                'name' => "{$student->first_name} {$student->last_name}",
            ] : null,
            'enrollments' => $enrollments,
        ]);
    }

    public function enroll(int $sectionId): RedirectResponse
    {
        $user = Auth::user();
        $student = Student::query()
            ->where('tenant_id', $user->tenant_id)
            ->where('user_id', $user->id)
            ->first();

        if (! $student) {
            return back()->withErrors([
                'student' => 'Your account is not linked to a student profile. Please contact your school administrator.',
            ]);
        }

        $status = DB::transaction(function () use ($sectionId, $student, $user): string {
            $section = CourseSection::query()
                ->where('tenant_id', $user->tenant_id)
                ->lockForUpdate()
                ->findOrFail($sectionId);

            $term = $section->academicTerm()
                ->where('tenant_id', $user->tenant_id)
                ->firstOrFail();
            if (! $term->registrationIsOpen()) {
                throw ValidationException::withMessages([
                    'section' => 'Registration for this section is closed.',
                ]);
            }

            $this->ensurePrerequisites($student, $section);

            $existing = Enrollment::query()
                ->where('tenant_id', $user->tenant_id)
                ->where('student_id', $student->student_id)
                ->where('course_section_id', $section->id)
                ->lockForUpdate()
                ->first();

            if ($existing && in_array($existing->enrollment_status, ['enrolled', 'waitlisted'], true)) {
                throw ValidationException::withMessages([
                    'section' => 'You are already enrolled or waitlisted for this section.',
                ]);
            }

            if ($this->hasScheduleConflict($student, $section)) {
                throw ValidationException::withMessages([
                    'section' => 'This section conflicts with another enrolled class.',
                ]);
            }

            $enrolledCount = $section->enrollments()
                ->where('tenant_id', $user->tenant_id)
                ->where('enrollment_status', 'enrolled')
                ->count();
            $status = $section->max_capacity === null || $enrolledCount < $section->max_capacity
                ? 'enrolled'
                : 'waitlisted';

            Enrollment::updateOrCreate(
                [
                    'student_id' => $student->student_id,
                    'course_section_id' => $section->id,
                ],
                [
                    'tenant_id' => $user->tenant_id,
                    'course_id' => $section->course_id,
                    'enrollment_date' => now()->toDateString(),
                    'enrollment_status' => $status,
                ],
            );

            return $status;
        });

        return back()->with(
            'success',
            $status === 'enrolled'
                ? 'You are enrolled in this class.'
                : 'The class is full. You have been added to the waitlist.',
        );
    }

    public function drop(int $enrollmentId): RedirectResponse
    {
        $user = Auth::user();
        $student = Student::query()
            ->where('tenant_id', $user->tenant_id)
            ->where('user_id', $user->id)
            ->firstOrFail();

        $promoted = DB::transaction(function () use ($enrollmentId, $student, $user): bool {
            $enrollment = Enrollment::query()
                ->where('tenant_id', $user->tenant_id)
                ->where('student_id', $student->student_id)
                ->whereIn('enrollment_status', ['enrolled', 'waitlisted'])
                ->lockForUpdate()
                ->findOrFail($enrollmentId);

            $section = CourseSection::query()
                ->where('tenant_id', $user->tenant_id)
                ->lockForUpdate()
                ->findOrFail($enrollment->course_section_id);

            $wasEnrolled = $enrollment->enrollment_status === 'enrolled';
            $enrollment->update(['enrollment_status' => 'dropped']);

            if (! $wasEnrolled || $section->max_capacity === null) {
                return false;
            }

            $waitlisted = $section->enrollments()
                ->where('tenant_id', $user->tenant_id)
                ->where('enrollment_status', 'waitlisted')
                ->orderBy('created_at')
                ->orderBy('enrollment_id')
                ->with(['student' => fn ($query) => $query->where('tenant_id', $user->tenant_id)])
                ->get();

            foreach ($waitlisted as $candidate) {
                if (! $candidate->student || $this->hasScheduleConflict($candidate->student, $section)) {
                    continue;
                }

                $candidate->update(['enrollment_status' => 'enrolled']);

                return true;
            }

            return false;
        });

        return back()->with(
            'success',
            $promoted
                ? 'Your class was dropped. The next eligible student has been promoted from the waitlist.'
                : 'Your class was dropped.',
        );
    }

    private function ensurePrerequisites(Student $student, CourseSection $section): void
    {
        $requiredCourseIds = DB::table('course_prerequisites')
            ->where('course_id', $section->course_id)
            ->pluck('prerequisite_course_id');

        if ($requiredCourseIds->isEmpty()) {
            return;
        }

        $completedCourseIds = Enrollment::query()
            ->where('tenant_id', $student->tenant_id)
            ->where('student_id', $student->student_id)
            ->where('enrollment_status', 'completed')
            ->pluck('course_id');
        $missingCourseIds = $requiredCourseIds->diff($completedCourseIds);

        if ($missingCourseIds->isNotEmpty()) {
            throw ValidationException::withMessages([
                'section' => 'Complete the required prerequisite courses before enrolling.',
            ]);
        }
    }

    private function hasScheduleConflict(Student $student, CourseSection $section): bool
    {
        if ($section->delivery_mode === 'on_demand' || ! $section->start_time || ! $section->end_time) {
            return false;
        }

        $days = $section->schedule_days ?? [];
        if ($days === []) {
            return false;
        }

        $enrolledSections = Enrollment::query()
            ->where('tenant_id', $student->tenant_id)
            ->where('student_id', $student->student_id)
            ->where('enrollment_status', 'enrolled')
            ->whereNotNull('course_section_id')
            ->with('courseSection')
            ->get()
            ->pluck('courseSection')
            ->filter(fn (?CourseSection $other) => $other !== null);

        foreach ($enrolledSections as $other) {
            if (
                $other->academic_term_id === $section->academic_term_id &&
                $other->delivery_mode !== 'on_demand' &&
                array_intersect($days, $other->schedule_days ?? []) !== [] &&
                $other->start_time &&
                $other->end_time &&
                $other->start_time < $section->end_time &&
                $section->start_time < $other->end_time
            ) {
                return true;
            }
        }

        return false;
    }
}
