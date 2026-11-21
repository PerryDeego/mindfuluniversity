<?php

namespace Tests\Feature\Dashboard;

use App\Models\Student;
use App\Models\AcademicTerm;
use App\Models\Course;
use App\Models\CourseSection;
use App\Models\Teacher;
use App\Models\TenantRole;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class DashboardTest extends TestCase
{
    use RefreshDatabase;

    public function test_administrator_dashboard_includes_school_overview(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->get(route('dashboard', $user->currentTeam->slug))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('dashboard')
                ->where('roleName', 'Administrator')
                ->where('schoolName', $user->tenant->school_name)
                ->where('stats', fn ($stats) => collect($stats)->pluck('key')->contains('students'))
                ->where('stats', fn ($stats) => collect($stats)->pluck('key')->contains('courses')),
            );
    }

    public function test_student_dashboard_is_limited_to_student_portal_information(): void
    {
        $user = User::factory()->create();
        $studentRole = TenantRole::createStudent($user->tenant_id);
        $user->update(['tenant_role_id' => $studentRole->id]);
        Student::create([
            'tenant_id' => $user->tenant_id,
            'user_id' => $user->id,
            'first_name' => 'Taylor',
            'last_name' => 'Student',
            'grade' => '1',
        ]);
        $user->update(['current_team_id' => null]);

        $this->actingAs($user)
            ->get(route('dashboard.personal'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('dashboard')
                ->where('roleName', 'Student')
                ->where('studentProfileLinked', true)
                ->where('stats', fn ($stats) => collect($stats)->pluck('key')->contains('my-classes'))
                ->where('stats', fn ($stats) => ! collect($stats)->pluck('key')->contains('students'))
                ->where('quickActions', fn ($actions) => collect($actions)->contains('href', '/catalog')),
            );
    }

    public function test_linked_teacher_dashboard_shows_only_assigned_sections(): void
    {
        $admin = User::factory()->create();
        $teacherAccount = User::factory()->create(['tenant_id' => $admin->tenant_id]);
        $teacherRole = TenantRole::createTeacher($admin->tenant_id);
        $teacherAccount->update(['tenant_role_id' => $teacherRole->id]);
        $teacher = Teacher::create([
            'tenant_id' => $admin->tenant_id,
            'user_id' => $teacherAccount->id,
            'first_name' => 'Morgan',
            'last_name' => 'Lee',
            'subject' => 'Science',
        ]);
        $course = Course::create([
            'tenant_id' => $admin->tenant_id,
            'course_name' => 'Biology',
            'teacher_id' => $teacher->teacher_id,
        ]);
        $term = AcademicTerm::create([
            'tenant_id' => $admin->tenant_id,
            'name' => 'Fall Term',
            'start_date' => '2026-09-01',
            'end_date' => '2026-12-20',
            'is_active' => true,
        ]);
        CourseSection::create([
            'tenant_id' => $admin->tenant_id,
            'course_id' => $course->course_id,
            'academic_term_id' => $term->id,
            'teacher_id' => $teacher->teacher_id,
            'section_name' => 'Section A',
            'delivery_mode' => 'on_demand',
        ]);

        $this->actingAs($teacherAccount)
            ->get(route('dashboard.personal'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('roleName', 'Teacher')
                ->where('teacherProfileLinked', true)
                ->has('teachingSections', 1)
                ->where('teachingSections.0.course', 'Biology')
                ->where('stats', fn ($stats) => collect($stats)->pluck('key')->contains('teaching-sections')),
            );
    }
}
