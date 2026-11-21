<?php

namespace Tests\Feature\Auth;

use Illuminate\Support\Facades\Route;
use Tests\TestCase;

class VerificationNotificationTest extends TestCase
{
    public function test_verification_notification_route_is_disabled(): void
    {
        $this->assertFalse(Route::has('verification.send'));
    }
}
