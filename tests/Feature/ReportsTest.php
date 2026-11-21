<?php

namespace Tests\Feature;

use App\Models\AcademicTerm;
use App\Models\Course;
use App\Models\CourseSection;
use App\Models\Enrollment;
use App\Models\Student;
use App\Models\Teacher;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ReportsTest extends TestCase
{
    use RefreshDatabase;

    public function test_reports_show_tenant_analytics_and_export_filtered_enrollments(): void
    {
        $admin = User::factory()->create();
        $teacher = Teacher::create([
            'tenant_id' => $admin->tenant_id,
            'first_name' => 'Avery',
            'last_name' => 'Wong',
            'subject' => 'Mathematics',
        ]);
        $course = Course::create([
            'tenant_id' => $admin->tenant_id,
            'course_name' => 'Applied Mathematics',
            'teacher_id' => $teacher->teacher_id,
        ]);
        $term = AcademicTerm::create([
            'tenant_id' => $admin->tenant_id,
            'name' => 'Spring Term',
            'start_date' => '2026-01-10',
            'end_date' => '2026-05-20',
            'is_active' => true,
        ]);
        $section = CourseSection::create([
            'tenant_id' => $admin->tenant_id,
            'course_id' => $course->course_id,
            'academic_term_id' => $term->id,
            'teacher_id' => $teacher->teacher_id,
            'section_name' => 'Section A',
            'delivery_mode' => 'online_live',
            'max_capacity' => 10,
        ]);
        $student = Student::create([
            'tenant_id' => $admin->tenant_id,
            'first_name' => 'Riley',
            'last_name' => 'Student',
            'grade' => '2',
        ]);
        Enrollment::create([
            'tenant_id' => $admin->tenant_id,
            'student_id' => $student->student_id,
            'course_id' => $course->course_id,
            'course_section_id' => $section->id,
            'enrollment_status' => 'enrolled',
            'enrollment_date' => '2026-01-15',
        ]);

        $this->actingAs($admin)
            ->get(route('reports.index', ['term_id' => $term->id]))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('reports/Index')
                ->where('stats.enrolled', 1)
                ->where('stats.capacityUtilization', 10)
                ->where('coursePerformance.0.name', 'Applied Mathematics')
                ->where('deliveryModes.0.mode', 'online_live'),
            );

        $response = $this->actingAs($admin)->get(route('reports.export', ['term_id' => $term->id]));
        $response->assertOk()->assertHeader('content-type', 'text/csv; charset=UTF-8');
        $this->assertStringContainsString('Riley Student', $response->streamedContent());
        $this->assertStringContainsString('Applied Mathematics', $response->streamedContent());
    }
}
