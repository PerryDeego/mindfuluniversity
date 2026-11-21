<?php

namespace Tests\Feature\Teachers;

use App\Models\Teacher;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class TeacherTest extends TestCase
{
    use RefreshDatabase;

    public function test_teacher_index_only_lists_teachers_from_the_users_tenant(): void
    {
        $user = User::factory()->create();
        $teacher = Teacher::create([
            'tenant_id' => $user->tenant_id,
            'first_name' => 'Jamie',
            'last_name' => 'Chen',
            'subject' => 'History',
        ]);
        $otherTenant = User::factory()->create();

        Teacher::create([
            'tenant_id' => $otherTenant->tenant_id,
            'first_name' => 'Alex',
            'last_name' => 'Rivera',
            'subject' => 'Science',
        ]);

        $this->actingAs($user)
            ->get(route('teachers.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('teacher/index')
                ->has('teachers', 1)
                ->where('teachers.0.teacher_id', $teacher->teacher_id),
            );
    }

    public function test_users_can_create_update_and_delete_teachers(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->post(route('teachers.store'), [
                'first_name' => 'Jamie',
                'last_name' => 'Chen',
                'subject' => 'History',
            ])
            ->assertRedirect(route('teachers.index'));

        $teacher = Teacher::query()->firstOrFail();

        $this->assertDatabaseCount('teachers', 1);
        $this->assertSame($user->tenant_id, $teacher->tenant_id);

        $this->put(route('teachers.update', $teacher->teacher_id), [
            'first_name' => 'Jamie',
            'last_name' => 'Chen',
            'subject' => 'Geography',
        ])->assertRedirect(route('teachers.index'));

        $this->assertDatabaseHas('teachers', [
            'teacher_id' => $teacher->teacher_id,
            'subject' => 'Geography',
        ]);

        $this->delete(route('teachers.destroy', $teacher->teacher_id))
            ->assertRedirect(route('teachers.index'));

        $this->assertDatabaseMissing('teachers', [
            'teacher_id' => $teacher->teacher_id,
        ]);
    }

    public function test_teacher_profile_can_link_only_an_unlinked_account_from_its_tenant(): void
    {
        $admin = User::factory()->create();
        $account = User::factory()->create(['tenant_id' => $admin->tenant_id]);
        $foreignAccount = User::factory()->create();

        $this->actingAs($admin)
            ->post(route('teachers.store'), [
                'first_name' => 'Morgan',
                'last_name' => 'Lee',
                'subject' => 'Science',
                'user_id' => $account->id,
            ])
            ->assertRedirect(route('teachers.index'));

        $teacher = Teacher::query()->where('user_id', $account->id)->firstOrFail();
        $this->assertSame($admin->tenant_id, $teacher->tenant_id);

        $this->actingAs($admin)
            ->get(route('teachers.edit', $teacher->teacher_id))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('teacher/update')
                ->where('teacher.user_id', $account->id)
                ->has('users', 2),
            );

        $this->actingAs($admin)
            ->put(route('teachers.update', $teacher->teacher_id), [
                'first_name' => 'Morgan',
                'last_name' => 'Lee',
                'subject' => 'Science',
                'user_id' => $foreignAccount->id,
            ])
            ->assertSessionHasErrors('user_id');
    }
}
