<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureTenantPermission
{
    /**
     * @param  array<int, string>  ...$permissions
     */
    public function handle(Request $request, Closure $next, string ...$permissions): Response
    {
        $user = $request->user();

        abort_unless(
            $user !== null &&
                collect($permissions)->contains(
                    fn (string $permission) => $user->hasTenantPermission($permission),
                ),
            403,
        );

        return $next($request);
    }
}
