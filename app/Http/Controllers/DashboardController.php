<?php

namespace App\Http\Controllers;

use App\Enums\TenantPermission;
use App\Models\AcademicTerm;
use App\Models\Course;
use App\Models\CourseSection;
use App\Models\Enrollment;
use App\Models\Student;
use App\Models\Teacher;
use App\Models\TeamInvitation;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(Request $request): Response
    {
        /** @var User $user */
        $user = $request->user();
        $permissions = $user->tenantRole?->permissions->pluck('permission')->all() ?? [];
        $hasPermission = fn (TenantPermission $permission): bool => in_array($permission->value, $permissions, true);
        $tenantId = $user->tenant_id;
        $student = Student::query()
            ->where('tenant_id', $tenantId)
            ->where('user_id', $user->id)
            ->first();
        $teacher = Teacher::query()
            ->where('tenant_id', $tenantId)
            ->where('user_id', $user->id)
            ->first();

        $stats = [];
        $addStat = function (string $key, string $label, int $value, string $detail, string $href) use (&$stats): void {
            $stats[] = compact('key', 'label', 'value', 'detail', 'href');
        };

        if ($hasPermission(TenantPermission::ViewStudents)) {
            $addStat('students', 'Students', Student::query()->where('tenant_id', $tenantId)->count(), 'Student profiles', '/students');
        }

        if ($hasPermission(TenantPermission::ViewCourses)) {
            $addStat('courses', 'Courses', Course::query()->where('tenant_id', $tenantId)->count(), 'In your course library', '/courses');
        }

        if ($hasPermission(TenantPermission::ViewTeachers)) {
            $addStat('teachers', 'Teachers', Teacher::query()->where('tenant_id', $tenantId)->count(), 'Teaching staff', '/teachers');
        }

        $now = now();
        $teachingSections = $teacher
            ? CourseSection::query()
                ->where('tenant_id', $tenantId)
                ->where('teacher_id', $teacher->teacher_id)
                ->with(['course:course_id,course_name', 'academicTerm:id,name'])
                ->withCount([
                    'enrollments as enrolled_count' => fn ($query) => $query
                        ->where('enrollment_status', 'enrolled'),
                    'enrollments as waitlisted_count' => fn ($query) => $query
                        ->where('enrollment_status', 'waitlisted'),
                ])
                ->orderByDesc('academic_term_id')
                ->limit(6)
                ->get()
                ->map(fn (CourseSection $section) => [
                    'id' => $section->id,
                    'courseId' => $section->course_id,
                    'course' => $section->course?->course_name ?? 'Course unavailable',
                    'section' => $section->section_name,
                    'term' => $section->academicTerm?->name ?? 'Term unavailable',
                    'deliveryMode' => $section->delivery_mode,
                    'enrolledCount' => $section->enrolled_count,
                    'waitlistedCount' => $section->waitlisted_count,
                ])
            : collect();

        if ($teacher && $hasPermission(TenantPermission::ManageCourseContent) && ! $hasPermission(TenantPermission::ManageUsers)) {
            $addStat('teaching-sections', 'My sections', CourseSection::query()
                ->where('tenant_id', $tenantId)
                ->where('teacher_id', $teacher->teacher_id)
                ->count(), 'Assigned teaching sections', '/courses');
            $addStat('teaching-students', 'My learners', Enrollment::query()
                ->where('tenant_id', $tenantId)
                ->where('enrollment_status', 'enrolled')
                ->whereHas('courseSection', fn ($query) => $query
                    ->where('tenant_id', $tenantId)
                    ->where('teacher_id', $teacher->teacher_id))
                ->count(), 'Enrolled across your sections', '/courses');
        }

        $openSectionsQuery = fn () => CourseSection::query()
            ->where('tenant_id', $tenantId)
            ->whereHas('academicTerm', fn ($query) => $query
                ->where('is_active', true)
                ->where(fn ($query) => $query
                    ->whereNull('registration_opens_at')
                    ->orWhere('registration_opens_at', '<=', $now))
                ->where(fn ($query) => $query
                    ->whereNull('registration_closes_at')
                    ->orWhere('registration_closes_at', '>=', $now)));
        $openSectionCount = $hasPermission(TenantPermission::ViewCatalog)
            ? $openSectionsQuery()->count()
            : 0;

        $myClasses = collect();
        if ($student && $hasPermission(TenantPermission::ViewEnrollments)) {
            $studentEnrollments = Enrollment::query()
                ->where('tenant_id', $tenantId)
                ->where('student_id', $student->student_id)
                ->whereIn('enrollment_status', ['enrolled', 'waitlisted'])
                ->with('courseSection.course', 'courseSection.academicTerm')
                ->orderByDesc('created_at')
                ->limit(4)
                ->get();

            $myClasses = $studentEnrollments->map(fn (Enrollment $enrollment) => [
                'id' => $enrollment->enrollment_id,
                'course' => $enrollment->courseSection?->course?->course_name ?? 'Course unavailable',
                'term' => $enrollment->courseSection?->academicTerm?->name ?? 'Term unavailable',
                'status' => $enrollment->enrollment_status,
                'deliveryMode' => $enrollment->courseSection?->delivery_mode ?? 'in_person',
                'sectionId' => $enrollment->courseSection?->id,
            ]);

            $addStat(
                'my-classes',
                'My classes',
                Enrollment::query()
                    ->where('tenant_id', $tenantId)
                    ->where('student_id', $student->student_id)
                    ->whereIn('enrollment_status', ['enrolled', 'waitlisted'])
                    ->count(),
                'Enrolled or waitlisted',
                '/my-classes',
            );
            $addStat(
                'waitlisted',
                'Waitlisted',
                Enrollment::query()
                    ->where('tenant_id', $tenantId)
                    ->where('student_id', $student->student_id)
                    ->where('enrollment_status', 'waitlisted')
                    ->count(),
                'Classes awaiting a seat',
                '/my-classes',
            );
        } elseif ($hasPermission(TenantPermission::ViewEnrollments) && $hasPermission(TenantPermission::ViewStudents)) {
            $addStat(
                'enrollments',
                'Active enrollments',
                Enrollment::query()->where('tenant_id', $tenantId)->where('enrollment_status', 'enrolled')->count(),
                'Across your school',
                '/enrollments',
            );
            $addStat(
                'waitlisted',
                'Waitlisted',
                Enrollment::query()->where('tenant_id', $tenantId)->where('enrollment_status', 'waitlisted')->count(),
                'Students awaiting a seat',
                '/enrollments',
            );
        }

        if ($hasPermission(TenantPermission::ViewCatalog)) {
            $addStat('open-sections', 'Open offerings', $openSectionCount, 'Available in the course catalog', '/catalog');
        }

        if ($hasPermission(TenantPermission::ManageUsers)) {
            $addStat('users', 'School accounts', User::query()->where('tenant_id', $tenantId)->count(), 'People with portal access', '/users');
        }

        $quickActions = [];
        $addAction = function (string $label, string $description, string $href, string $icon) use (&$quickActions): void {
            $quickActions[] = compact('label', 'description', 'href', 'icon');
        };

        if ($hasPermission(TenantPermission::ViewCatalog)) {
            $addAction('Browse course catalog', 'Explore on-campus, live, and on-demand classes.', '/catalog', 'book');
        }
        if ($hasPermission(TenantPermission::ViewEnrollments) && $student) {
            $addAction('View my classes', 'Check your schedule and enrollment status.', '/my-classes', 'calendar');
        }
        if ($student && $hasPermission(TenantPermission::ViewAssignments)) {
            $addAction('Open student center', 'Review assignments, grades, resources, and school updates.', '/student-center', 'student');
        }
        if ($hasPermission(TenantPermission::CreateStudents)) {
            $addAction('Add a student', 'Create a profile and connect a portal account.', '/students', 'student');
        }
        if ($hasPermission(TenantPermission::CreateCourses)) {
            $addAction('Manage courses', 'Build and maintain your course library.', '/courses', 'course');
        }
        if ($teacher && $hasPermission(TenantPermission::ManageCourseContent) && $teachingSections->isNotEmpty()) {
            $firstCourseId = $teachingSections->first()['courseId'];
            $addAction('Manage lesson content', 'Organize modules and self-paced lessons.', "/courses/{$firstCourseId}/modules", 'course');
        }
        if ($hasPermission(TenantPermission::ManageSections) || $hasPermission(TenantPermission::ManageTerms)) {
            $addAction('Set up classes', 'Publish sections and manage registration terms.', '/academic-sections', 'setup');
        }
        if ($hasPermission(TenantPermission::ManageUsers)) {
            $addAction('Manage users & roles', 'Control access for your school community.', '/users', 'users');
        }

        $upcomingTerms = ($hasPermission(TenantPermission::ManageTerms) || $hasPermission(TenantPermission::ManageSections))
            ? AcademicTerm::query()
                ->where('tenant_id', $tenantId)
                ->where('is_active', true)
                ->where('end_date', '>=', $now->toDateString())
                ->withCount('sections')
                ->orderBy('start_date')
                ->limit(3)
                ->get(['id', 'name', 'start_date', 'end_date'])
                ->map(fn (AcademicTerm $term) => [
                    'id' => $term->id,
                    'name' => $term->name,
                    'startDate' => $term->start_date->toDateString(),
                    'endDate' => $term->end_date->toDateString(),
                    'sectionsCount' => $term->sections_count,
                ])
            : collect();

        $email = strtolower($user->email);

        $pendingInvitations = TeamInvitation::query()
            ->with(['inviter', 'team'])
            ->whereRaw('LOWER(email) = ?', [$email])
            ->whereNull('accepted_at')
            ->where(fn ($query) => $query
                ->whereNull('expires_at')
                ->orWhere('expires_at', '>=', now()))
            ->latest()
            ->get()
            ->map(fn (TeamInvitation $invitation) => [
                'code' => $invitation->code,
                'inviterName' => $invitation->inviter->name,
                'team' => [
                    'name' => $invitation->team->name,
                    'slug' => $invitation->team->slug,
                ],
            ]);

        return Inertia::render('dashboard', [
            'pendingInvitations' => $pendingInvitations,
            'schoolName' => $user->tenant?->school_name ?? 'Your school',
            'roleName' => $user->tenantRole?->name ?? 'School member',
            'stats' => $stats,
            'quickActions' => $quickActions,
            'myClasses' => $myClasses,
            'teachingSections' => $teachingSections,
            'upcomingTerms' => $upcomingTerms,
            'studentProfileLinked' => $student !== null,
            'studentProfileRequired' => $user->tenantRole?->name === 'Student' && $student === null,
            'teacherProfileLinked' => $teacher !== null,
            'canManageCourseContent' => $hasPermission(TenantPermission::ManageCourseContent),
        ]);
    }
}
