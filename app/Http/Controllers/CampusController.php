<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class CampusController extends Controller
{
    public function index(): Response
    {
        /** @var User $user */
        $user = Auth::user();

        $posts = DB::table('campus_posts')
            ->where('tenant_id', $user->tenant_id)
            ->when(! $user->hasTenantPermission('communications.manage'), fn ($query) => $query
                ->whereNotNull('published_at')
                ->where('published_at', '<=', now())
                ->where(fn ($query) => $query->whereNull('ends_at')->orWhere('ends_at', '>=', now())))
            ->orderByDesc('created_at')
            ->limit(100)
            ->get(['id', 'type', 'title', 'body', 'starts_at', 'ends_at', 'published_at']);

        return Inertia::render('campus/index', [
            'posts' => $posts,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        /** @var User $user */
        $user = Auth::user();
        $data = $request->validate([
            'type' => ['required', Rule::in(['announcement', 'event'])],
            'title' => ['required', 'string', 'max:160'],
            'body' => ['required', 'string', 'max:10000'],
            'starts_at' => ['nullable', 'date'],
            'ends_at' => ['nullable', 'date', 'after_or_equal:starts_at'],
            'published' => ['required', 'boolean'],
        ]);

        DB::table('campus_posts')->insert([
            'tenant_id' => $user->tenant_id,
            'created_by' => $user->id,
            'type' => $data['type'],
            'title' => $data['title'],
            'body' => $data['body'],
            'starts_at' => $data['starts_at'] ?? null,
            'ends_at' => $data['ends_at'] ?? null,
            'published_at' => $data['published'] ? now() : null,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return back()->with('success', 'Campus post saved.');
    }

    public function destroy(int $postId): RedirectResponse
    {
        $deleted = DB::table('campus_posts')
            ->where('tenant_id', Auth::user()->tenant_id)
            ->where('id', $postId)
            ->delete();
        abort_unless($deleted === 1, 404);

        return back()->with('success', 'Campus post deleted.');
    }
}
