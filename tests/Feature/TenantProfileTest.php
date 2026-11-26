<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class TenantProfileTest extends TestCase
{
    use RefreshDatabase;

    public function test_school_profile_exposes_structured_address_fields(): void
    {
        $user = User::factory()->create();
        $user->tenant()->update([
            'address' => '120 Campus Drive',
            'address_line_2' => 'Suite 4',
            'city' => 'Springfield',
            'state_province' => 'IL',
            'postal_code' => '62701',
            'country' => 'United States',
        ]);

        $this->actingAs($user)
            ->get(route('tenant.edit'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('tenant/edit')
                ->where('tenant.address', '120 Campus Drive')
                ->where('tenant.address_line_2', 'Suite 4')
                ->where('tenant.city', 'Springfield')
                ->where('tenant.state_province', 'IL')
                ->where('tenant.postal_code', '62701')
                ->where('tenant.country', 'United States'),
            );
    }

    public function test_school_profile_saves_the_full_address(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->put(route('tenant.update'), [
                'school_name' => 'Mary',
                'address' => '120 Campus Drive',
                'address_line_2' => 'Suite 4',
                'city' => 'Springfield',
                'state_province' => 'IL',
                'postal_code' => '62701',
                'country' => 'United States',
                'graduation_credits_required' => 120,
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('tenants', [
            'tenant_id' => $user->tenant_id,
            'school_name' => 'Mary',
            'address' => '120 Campus Drive',
            'address_line_2' => 'Suite 4',
            'city' => 'Springfield',
            'state_province' => 'IL',
            'postal_code' => '62701',
            'country' => 'United States',
            'graduation_credits_required' => 120,
        ]);
    }

    public function test_school_profile_requires_complete_address_when_started(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->put(route('tenant.update'), [
                'school_name' => 'Mary',
                'address' => '120 Campus Drive',
                'address_line_2' => '',
                'city' => '',
                'state_province' => '',
                'postal_code' => '',
                'country' => '',
                'graduation_credits_required' => 120,
            ])
            ->assertSessionHasErrors([
                'city',
                'state_province',
                'postal_code',
                'country',
            ]);
    }

    public function test_school_profile_allows_the_address_to_be_cleared(): void
    {
        $user = User::factory()->create();
        $user->tenant()->update([
            'address' => '120 Campus Drive',
            'city' => 'Springfield',
            'state_province' => 'IL',
            'postal_code' => '62701',
            'country' => 'United States',
        ]);

        $this->actingAs($user)
            ->put(route('tenant.update'), [
                'school_name' => 'Mary',
                'address' => '',
                'address_line_2' => '',
                'city' => '',
                'state_province' => '',
                'postal_code' => '',
                'country' => '',
                'graduation_credits_required' => 120,
            ])
            ->assertRedirect();

        $tenant = DB::table('tenants')->where('tenant_id', $user->tenant_id)->first();

        $this->assertNull($tenant->address);
        $this->assertNull($tenant->city);
        $this->assertNull($tenant->state_province);
        $this->assertNull($tenant->postal_code);
        $this->assertNull($tenant->country);
    }
}
