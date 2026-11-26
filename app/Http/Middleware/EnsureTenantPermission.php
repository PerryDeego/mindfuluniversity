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

        // When multiple permissions are listed, all of them are required.
        // This keeps paired checks such as "students.view,grades.view" from
        // granting access to anyone holding only one half of the pair.
        abort_unless(
            $user !== null &&
                collect($permissions)->every(
                    fn (string $permission) => $user->hasTenantPermission($permission),
                ),
            403,
        );

        return $next($request);
    }
}
