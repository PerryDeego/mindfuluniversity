<?php

namespace Tests\Feature;

use App\Models\AcademicTerm;
use App\Models\Course;
use App\Models\CourseSection;
use App\Models\Enrollment;
use App\Models\Lesson;
use App\Models\Student;
use App\Models\Teacher;
use App\Models\TenantRole;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class CourseLearningTest extends TestCase
{
    use RefreshDatabase;

    public function test_assigned_teacher_can_author_content_and_enrolled_student_can_complete_lessons(): void
    {
        $schoolAdmin = User::factory()->create();
        $teacherAccount = User::factory()->create(['tenant_id' => $schoolAdmin->tenant_id]);
        $teacherRole = TenantRole::createTeacher($schoolAdmin->tenant_id);
        $teacherAccount->update(['tenant_role_id' => $teacherRole->id]);
        $teacher = Teacher::create([
            'tenant_id' => $schoolAdmin->tenant_id,
            'user_id' => $teacherAccount->id,
            'first_name' => 'Morgan',
            'last_name' => 'Lee',
            'subject' => 'Science',
        ]);
        $course = Course::create([
            'tenant_id' => $schoolAdmin->tenant_id,
            'teacher_id' => $teacher->teacher_id,
            'course_name' => 'Intro to Biology',
        ]);
        $term = AcademicTerm::create([
            'tenant_id' => $schoolAdmin->tenant_id,
            'name' => 'Fall Term',
            'start_date' => '2026-09-01',
            'end_date' => '2026-12-20',
            'is_active' => true,
        ]);
        $section = CourseSection::create([
            'tenant_id' => $schoolAdmin->tenant_id,
            'course_id' => $course->course_id,
            'academic_term_id' => $term->id,
            'teacher_id' => $teacher->teacher_id,
            'section_name' => 'Self-paced',
            'delivery_mode' => 'on_demand',
        ]);

        $this->actingAs($teacherAccount)
            ->post(route('courses.modules.store', $course->course_id), [
                'title' => 'Getting started',
                'description' => 'Core concepts',
            ])
            ->assertSessionHasNoErrors();

        $module = $course->modules()->firstOrFail();
        $this->actingAs($teacherAccount)
            ->post(route('course-modules.lessons.store', $module->id), [
                'title' => 'Cell structure',
                'lesson_type' => 'reading',
                'content' => 'Cells contain organized structures.',
            ])
            ->assertSessionHasNoErrors();

        $lesson = Lesson::query()->firstOrFail();
        $studentAccount = User::factory()->create(['tenant_id' => $schoolAdmin->tenant_id]);
        $studentRole = TenantRole::createStudent($schoolAdmin->tenant_id);
        $studentAccount->update(['tenant_role_id' => $studentRole->id]);
        $student = Student::create([
            'tenant_id' => $schoolAdmin->tenant_id,
            'user_id' => $studentAccount->id,
            'first_name' => 'Taylor',
            'last_name' => 'Student',
            'grade' => '1',
        ]);
        $enrollment = Enrollment::create([
            'tenant_id' => $schoolAdmin->tenant_id,
            'student_id' => $student->student_id,
            'course_id' => $course->course_id,
            'course_section_id' => $section->id,
            'enrollment_status' => 'enrolled',
            'enrollment_date' => '2026-09-01',
        ]);

        $this->actingAs($studentAccount)
            ->get(route('my-classes.learn', $section->id))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('course-modules/player')
                ->where('lesson.id', $lesson->id)
                ->where('progressPercent', 0),
            );

        $this->actingAs($studentAccount)
            ->patch(route('my-classes.lessons.progress', [$section->id, $lesson->id]), [
                'completed' => true,
            ])
            ->assertSessionHasNoErrors();

        $this->assertDatabaseHas('lesson_progress', [
            'student_id' => $student->student_id,
            'lesson_id' => $lesson->id,
        ]);

        $enrollment->update(['enrollment_status' => 'waitlisted']);
        $this->actingAs($studentAccount)
            ->get(route('my-classes.learn', $section->id))
            ->assertNotFound();
    }

    public function test_teacher_cannot_manage_another_teachers_course_content(): void
    {
        $admin = User::factory()->create();
        $teacherAccount = User::factory()->create(['tenant_id' => $admin->tenant_id]);
        $teacherRole = TenantRole::createTeacher($admin->tenant_id);
        $teacherAccount->update(['tenant_role_id' => $teacherRole->id]);
        $teacher = Teacher::create([
            'tenant_id' => $admin->tenant_id,
            'user_id' => $teacherAccount->id,
            'first_name' => 'Jordan',
            'last_name' => 'Kim',
            'subject' => 'History',
        ]);
        $otherTeacher = Teacher::create([
            'tenant_id' => $admin->tenant_id,
            'first_name' => 'Alex',
            'last_name' => 'Gray',
            'subject' => 'Science',
        ]);
        $course = Course::create([
            'tenant_id' => $admin->tenant_id,
            'teacher_id' => $otherTeacher->teacher_id,
            'course_name' => 'World History',
        ]);

        $this->actingAs($teacherAccount)
            ->get(route('courses.modules.index', $course->course_id))
            ->assertForbidden();

        $this->assertNotSame($teacher->teacher_id, $otherTeacher->teacher_id);
    }
}
