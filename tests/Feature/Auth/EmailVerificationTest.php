<?php

namespace Tests\Feature\Auth;

use Illuminate\Support\Facades\Route;
use Tests\TestCase;

class EmailVerificationTest extends TestCase
{
    public function test_dashboard_and_settings_routes_do_not_require_email_verification(): void
    {
        $dashboardRoute = Route::getRoutes()->getByName('dashboard');
        $settingsRoute = Route::getRoutes()->getByName('appearance.edit');

        $this->assertNotNull($dashboardRoute);
        $this->assertNotNull($settingsRoute);
        $this->assertNotContains('verified', $dashboardRoute->gatherMiddleware());
        $this->assertNotContains('verified', $settingsRoute->gatherMiddleware());
    }

    public function test_email_verification_routes_are_disabled(): void
    {
        $this->assertFalse(Route::has('verification.notice'));
        $this->assertFalse(Route::has('verification.verify'));
    }
}
