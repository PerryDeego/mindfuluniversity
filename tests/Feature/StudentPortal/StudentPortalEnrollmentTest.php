<?php

namespace Tests\Feature\StudentPortal;

use App\Models\AcademicTerm;
use App\Models\Course;
use App\Models\CourseSection;
use App\Models\Enrollment;
use App\Models\Student;
use App\Models\Teacher;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class StudentPortalEnrollmentTest extends TestCase
{
    use RefreshDatabase;

    public function test_full_sections_waitlist_students_and_promote_them_when_a_seat_opens(): void
    {
        $firstUser = User::factory()->create();
        $waitlistedUser = User::factory()->create(['tenant_id' => $firstUser->tenant_id]);
        $firstStudent = Student::create([
            'tenant_id' => $firstUser->tenant_id,
            'user_id' => $firstUser->id,
            'first_name' => 'First',
            'last_name' => 'Student',
            'grade' => '1',
        ]);
        $waitlistedStudent = Student::create([
            'tenant_id' => $firstUser->tenant_id,
            'user_id' => $waitlistedUser->id,
            'first_name' => 'Waitlisted',
            'last_name' => 'Student',
            'grade' => '1',
        ]);
        $teacher = Teacher::create([
            'tenant_id' => $firstUser->tenant_id,
            'first_name' => 'Jamie',
            'last_name' => 'Chen',
            'subject' => 'Science',
        ]);
        $course = Course::create([
            'tenant_id' => $firstUser->tenant_id,
            'course_name' => 'Biology',
            'teacher_id' => $teacher->teacher_id,
        ]);
        $term = AcademicTerm::create([
            'tenant_id' => $firstUser->tenant_id,
            'name' => 'Fall Term',
            'start_date' => '2026-09-01',
            'end_date' => '2026-12-20',
            'is_active' => true,
        ]);
        $section = CourseSection::create([
            'tenant_id' => $firstUser->tenant_id,
            'course_id' => $course->course_id,
            'academic_term_id' => $term->id,
            'teacher_id' => $teacher->teacher_id,
            'delivery_mode' => 'on_demand',
            'max_capacity' => 1,
        ]);

        $this->actingAs($firstUser)
            ->post(route('catalog.enroll', $section->id))
            ->assertSessionHasNoErrors();
        $this->actingAs($waitlistedUser)
            ->post(route('catalog.enroll', $section->id))
            ->assertSessionHasNoErrors();

        $this->assertDatabaseHas('enrollments', [
            'student_id' => $firstStudent->student_id,
            'course_section_id' => $section->id,
            'enrollment_status' => 'enrolled',
        ]);
        $this->assertDatabaseHas('enrollments', [
            'student_id' => $waitlistedStudent->student_id,
            'course_section_id' => $section->id,
            'enrollment_status' => 'waitlisted',
        ]);

        $firstEnrollment = Enrollment::query()
            ->where('student_id', $firstStudent->student_id)
            ->firstOrFail();

        $this->actingAs($firstUser)
            ->delete(route('my-classes.drop', $firstEnrollment->enrollment_id))
            ->assertSessionHasNoErrors();

        $this->assertDatabaseHas('enrollments', [
            'student_id' => $firstStudent->student_id,
            'course_section_id' => $section->id,
            'enrollment_status' => 'dropped',
        ]);
        $this->assertDatabaseHas('enrollments', [
            'student_id' => $waitlistedStudent->student_id,
            'course_section_id' => $section->id,
            'enrollment_status' => 'enrolled',
        ]);
    }
}
