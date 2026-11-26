<?php

namespace App\Http\Controllers;

use App\Enums\TenantPermission;
use App\Models\Teacher;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class StudentMessageController extends Controller
{
    public function index(): Response|RedirectResponse
    {
        /** @var User $user */
        $user = Auth::user();
        $student = $user->studentProfile();

        if (! $student) {
            return redirect()->route('my-classes.index')->withErrors([
                'student' => 'Your account is not linked to a student profile. Please contact your school administrator.',
            ]);
        }

        $messages = DB::table('student_messages as m')
            ->leftJoin('users as u', function ($join) use ($user) {
                $join->on('u.id', '=', 'm.created_by')
                    ->where('u.tenant_id', '=', $user->tenant_id);
            })
            ->where('m.tenant_id', $user->tenant_id)
            ->where('m.student_id', $student->student_id)
            ->where(fn ($query) => $query->whereNull('m.published_at')->orWhere('m.published_at', '<=', now()))
            ->orderByDesc('m.published_at')
            ->get(['m.id', 'm.title', 'm.body', 'm.published_at', 'm.read_at', 'u.name as sender'])
            ->map(fn (object $message): array => [
                'id' => (int) $message->id,
                'title' => $message->title,
                'body' => $message->body,
                'published_at' => $message->published_at,
                'read_at' => $message->read_at,
                'sender' => $message->sender ?? 'School',
            ]);

        $announcements = [];
        if ($user->hasTenantPermission(TenantPermission::ViewCommunications)) {
            $announcements = DB::table('campus_posts')
                ->where('tenant_id', $user->tenant_id)
                ->whereNotNull('published_at')
                ->where('published_at', '<=', now())
                ->where(fn ($query) => $query->whereNull('ends_at')->orWhere('ends_at', '>=', now()))
                ->orderByDesc('published_at')
                ->limit(20)
                ->get(['id', 'type', 'title', 'body', 'published_at'])
                ->map(fn (object $post): array => [
                    'id' => (int) $post->id,
                    'type' => $post->type,
                    'title' => $post->title,
                    'body' => $post->body,
                    'published_at' => $post->published_at,
                ]);
        }

        return Inertia::render('student-portal/messages', [
            'student' => [
                'name' => "{$student->first_name} {$student->last_name}",
                'grade' => $student->grade,
            ],
            'messages' => $messages,
            'announcements' => $announcements,
        ]);
    }

    public function markRead(int $messageId): RedirectResponse
    {
        /** @var User $user */
        $user = Auth::user();
        $student = $user->studentProfileOrFail();

        $updated = DB::table('student_messages')
            ->where('tenant_id', $user->tenant_id)
            ->where('id', $messageId)
            ->where('student_id', $student->student_id)
            ->update(['read_at' => now()]);

        abort_unless($updated > 0, 404);

        return back()->with('success', 'Message marked as read.');
    }

    /**
     * Staff message composer. Teachers may message students they teach;
     * administrators may message any student in their school.
     */
    public function store(Request $request): RedirectResponse
    {
        /** @var User $user */
        $user = Auth::user();
        $tenantId = $user->tenant_id;

        $data = $request->validate([
            'student_id' => [
                'required',
                'integer',
                Rule::exists('students', 'student_id')->where('tenant_id', $tenantId),
            ],
            'title' => ['required', 'string', 'max:160'],
            'body' => ['required', 'string', 'max:5000'],
        ]);

        if (! $user->hasTenantPermission(TenantPermission::ManageUsers)) {
            $teacher = Teacher::query()
                ->where('tenant_id', $tenantId)
                ->where('user_id', $user->id)
                ->firstOrFail();

            $isTaughtByTeacher = DB::table('enrollments as e')
                ->join('course_sections as cs', function ($join) use ($tenantId) {
                    $join->on('cs.id', '=', 'e.course_section_id')
                        ->where('cs.tenant_id', '=', $tenantId);
                })
                ->where('e.tenant_id', $tenantId)
                ->where('e.student_id', $data['student_id'])
                ->where('cs.teacher_id', $teacher->teacher_id)
                ->exists();

            abort_unless($isTaughtByTeacher, 403);
        }

        DB::table('student_messages')->insert([
            'tenant_id' => $tenantId,
            'student_id' => $data['student_id'],
            'created_by' => $user->id,
            'title' => $data['title'],
            'body' => $data['body'],
            'published_at' => now(),
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return back()->with('success', 'Message sent.');
    }
}
