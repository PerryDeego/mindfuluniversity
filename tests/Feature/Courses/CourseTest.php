<?php

namespace Tests\Feature\Courses;

use App\Models\Course;
use App\Models\Teacher;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class CourseTest extends TestCase
{
    use RefreshDatabase;

    public function test_course_index_orders_courses_by_course_name(): void
    {
        $user = User::factory()->create();
        $teacher = Teacher::create([
            'tenant_id' => $user->tenant_id,
            'first_name' => 'Jamie',
            'last_name' => 'Chen',
            'subject' => 'Science',
        ]);

        $biology = Course::create([
            'tenant_id' => $user->tenant_id,
            'course_name' => 'Biology',
            'teacher_id' => $teacher->teacher_id,
        ]);
        $algebra = Course::create([
            'tenant_id' => $user->tenant_id,
            'course_name' => 'Algebra',
            'teacher_id' => $teacher->teacher_id,
        ]);

        $this->actingAs($user)
            ->get(route('courses.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('course/index')
                ->has('courses', 2)
                ->where('courses.0.course_id', $algebra->course_id)
                ->where('courses.1.course_id', $biology->course_id)
                ->has('teachers', 1),
            );
    }

    public function test_courses_can_be_created_and_updated_with_a_tenant_teacher(): void
    {
        $user = User::factory()->create();
        $teacher = Teacher::create([
            'tenant_id' => $user->tenant_id,
            'first_name' => 'Jamie',
            'last_name' => 'Chen',
            'subject' => 'Science',
        ]);

        $this->actingAs($user)
            ->post(route('courses.store'), [
                'course_name' => 'Biology',
                'teacher_id' => $teacher->teacher_id,
            ])
            ->assertRedirect(route('courses.index'));

        $course = Course::query()->firstOrFail();
        $this->assertDatabaseHas('courses', [
            'course_id' => $course->course_id,
            'tenant_id' => $user->tenant_id,
            'course_name' => 'Biology',
            'teacher_id' => $teacher->teacher_id,
        ]);

        $this->put(route('courses.update', $course->course_id), [
            'course_name' => 'Advanced Biology',
            'teacher_id' => $teacher->teacher_id,
        ])->assertRedirect(route('courses.index'));

        $this->assertDatabaseHas('courses', [
            'course_id' => $course->course_id,
            'course_name' => 'Advanced Biology',
        ]);
    }

    public function test_courses_cannot_be_assigned_to_another_tenants_teacher(): void
    {
        $user = User::factory()->create();
        $otherUser = User::factory()->create();
        $otherTeacher = Teacher::create([
            'tenant_id' => $otherUser->tenant_id,
            'first_name' => 'Alex',
            'last_name' => 'Rivera',
            'subject' => 'History',
        ]);

        $this->actingAs($user)
            ->post(route('courses.store'), [
                'course_name' => 'World History',
                'teacher_id' => $otherTeacher->teacher_id,
            ])
            ->assertSessionHasErrors('teacher_id');

        $this->assertDatabaseCount('courses', 0);
    }
}
