<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnforceHttps
{
    public function handle(Request $request, Closure $next): Response
    {
        // The local development server (php artisan serve) does not serve
        // HTTPS. Forcing HTTPS here sends the browser to a TLS connection on a
        // plain HTTP socket, which fails with ERR_CONNECTION_CLOSED.
        $isLocalHost = in_array($request->getHost(), ['127.0.0.1', 'localhost', '::1'], true);

        if (app()->environment('production') && ! $isLocalHost && ! $request->isSecure()) {
            return redirect()->secure($request->getRequestUri(), 301);
        }

        return $next($request);
    }
}
