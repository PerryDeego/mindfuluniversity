<?php

namespace Tests\Feature\Students;

use App\Models\Student;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class StudentAccountLinkTest extends TestCase
{
    use RefreshDatabase;

    public function test_student_profile_can_link_an_account_from_the_same_school(): void
    {
        $admin = User::factory()->create();
        $studentAccount = User::factory()->create(['tenant_id' => $admin->tenant_id]);

        $this->actingAs($admin)
            ->post(route('students.store'), [
                'first_name' => 'Morgan',
                'last_name' => 'Student',
                'grade' => '1',
                'user_id' => $studentAccount->id,
            ])
            ->assertRedirect(route('students.index'));

        $student = Student::query()->where('user_id', $studentAccount->id)->firstOrFail();

        $this->assertDatabaseHas('students', [
            'tenant_id' => $admin->tenant_id,
            'user_id' => $studentAccount->id,
            'first_name' => 'Morgan',
        ]);

        $this->actingAs($admin)
            ->get(route('students.show', $student->student_id))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('student/show')
                ->where('student.user_id', $studentAccount->id)
                ->where('users', fn ($users) => $users->contains('id', $studentAccount->id)),
            );
    }

    public function test_student_profile_cannot_link_an_account_from_another_school(): void
    {
        $admin = User::factory()->create();
        $foreignAccount = User::factory()->create();

        $this->actingAs($admin)
            ->post(route('students.store'), [
                'first_name' => 'Morgan',
                'last_name' => 'Student',
                'grade' => '1',
                'user_id' => $foreignAccount->id,
            ])
            ->assertSessionHasErrors('user_id');

        $this->assertDatabaseCount('students', 0);
    }
}
