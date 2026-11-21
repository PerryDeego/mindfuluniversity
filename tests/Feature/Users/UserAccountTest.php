<?php

namespace Tests\Feature\Users;

use App\Models\TenantRole;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class UserAccountTest extends TestCase
{
    use RefreshDatabase;

    public function test_school_admin_can_create_an_account_with_a_school_role(): void
    {
        $admin = User::factory()->create();
        $studentRole = TenantRole::createStudent($admin->tenant_id);

        $this->actingAs($admin)
            ->from(route('users.index'))
            ->post(route('users.store'), [
                'name' => 'Taylor Student',
                'email' => 'taylor@example.test',
                'password' => 'a-strong-password',
                'password_confirmation' => 'a-strong-password',
                'tenant_role_id' => $studentRole->id,
            ])
            ->assertRedirect(route('users.index'));

        $studentAccount = User::query()->where('email', 'taylor@example.test')->firstOrFail();

        $this->assertSame($admin->tenant_id, $studentAccount->tenant_id);
        $this->assertSame($studentRole->id, $studentAccount->tenant_role_id);
        $this->assertNotNull($studentAccount->current_team_id);
        $this->assertTrue(Hash::check('a-strong-password', $studentAccount->password));
    }

    public function test_school_admin_cannot_assign_a_role_from_another_tenant(): void
    {
        $admin = User::factory()->create();
        $otherUser = User::factory()->create();
        $foreignRole = TenantRole::createStudent($otherUser->tenant_id);

        $this->actingAs($admin)
            ->from(route('users.index'))
            ->post(route('users.store'), [
                'name' => 'Foreign Student',
                'email' => 'foreign@example.test',
                'password' => 'a-strong-password',
                'password_confirmation' => 'a-strong-password',
                'tenant_role_id' => $foreignRole->id,
            ])
            ->assertSessionHasErrors('tenant_role_id');

        $this->assertDatabaseMissing('users', ['email' => 'foreign@example.test']);
    }
}
