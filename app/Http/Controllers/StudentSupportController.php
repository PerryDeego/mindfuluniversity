<?php

namespace App\Http\Controllers;

use App\Enums\TenantPermission;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class StudentSupportController extends Controller
{
    private const SERVICE_CATEGORIES = [
        'Housing',
        'Meal plan',
        'IT helpdesk',
        'Library',
        'Career services',
        'Other',
    ];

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

        $supportRequests = [];
        if ($user->hasTenantPermission(TenantPermission::ViewSupport)) {
            $supportRequests = DB::table('student_support_requests')
                ->where('tenant_id', $user->tenant_id)
                ->where('student_id', $student->student_id)
                ->orderByDesc('created_at')
                ->get(['id', 'category', 'subject', 'details', 'status', 'response', 'created_at', 'updated_at'])
                ->map(fn (object $request): array => [
                    'id' => (int) $request->id,
                    'category' => $request->category,
                    'subject' => $request->subject,
                    'details' => $request->details,
                    'status' => $request->status,
                    'response' => $request->response,
                    'created_at' => $request->created_at,
                    'updated_at' => $request->updated_at,
                ]);
        }

        $advisingRequests = [];
        $advisors = [];
        if ($user->hasTenantPermission(TenantPermission::ViewAdvising)) {
            $advisingRequests = DB::table('student_advising_requests as ar')
                ->leftJoin('teachers as t', 't.teacher_id', '=', 'ar.advisor_teacher_id')
                ->where('ar.tenant_id', $user->tenant_id)
                ->where('ar.student_id', $student->student_id)
                ->orderByDesc('ar.created_at')
                ->get([
                    'ar.id', 'ar.topic', 'ar.message', 'ar.preferred_at',
                    'ar.scheduled_at', 'ar.status', 'ar.notes',
                    't.first_name', 't.last_name', 't.subject',
                ])
                ->map(fn (object $request): array => [
                    'id' => (int) $request->id,
                    'topic' => $request->topic,
                    'message' => $request->message,
                    'preferred_at' => $request->preferred_at,
                    'scheduled_at' => $request->scheduled_at,
                    'status' => $request->status,
                    'notes' => $request->notes,
                    'advisor' => trim(($request->first_name ?? '').' '.($request->last_name ?? '')),
                    'advisor_subject' => $request->subject,
                ]);

            $advisors = DB::table('teachers')
                ->where('tenant_id', $user->tenant_id)
                ->orderBy('last_name')
                ->get(['teacher_id', 'first_name', 'last_name', 'subject'])
                ->map(fn (object $advisor): array => [
                    'id' => (int) $advisor->teacher_id,
                    'name' => trim("{$advisor->first_name} {$advisor->last_name}"),
                    'subject' => $advisor->subject,
                ]);
        }

        return Inertia::render('student-portal/support', [
            'student' => [
                'name' => "{$student->first_name} {$student->last_name}",
                'grade' => $student->grade,
            ],
            'supportRequests' => $supportRequests,
            'advisingRequests' => $advisingRequests,
            'advisors' => $advisors,
            'serviceCategories' => self::SERVICE_CATEGORIES,
            'can' => [
                'request_support' => $user->hasTenantPermission(TenantPermission::RequestSupport),
                'request_advising' => $user->hasTenantPermission(TenantPermission::RequestAdvising),
            ],
        ]);
    }

    public function storeSupportRequest(Request $request): RedirectResponse
    {
        /** @var User $user */
        $user = Auth::user();
        $student = $user->studentProfileOrFail();

        $data = $request->validate([
            'category' => ['required', Rule::in(self::SERVICE_CATEGORIES)],
            'subject' => ['required', 'string', 'max:160'],
            'details' => ['required', 'string', 'max:5000'],
        ]);

        DB::table('student_support_requests')->insert([
            'tenant_id' => $user->tenant_id,
            'student_id' => $student->student_id,
            'category' => $data['category'],
            'subject' => $data['subject'],
            'details' => $data['details'],
            'status' => 'open',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return back()->with('success', 'Your support request has been submitted.');
    }

    public function storeAdvisingRequest(Request $request): RedirectResponse
    {
        /** @var User $user */
        $user = Auth::user();
        $student = $user->studentProfileOrFail();

        $data = $request->validate([
            'advisor_teacher_id' => [
                'nullable',
                'integer',
                Rule::exists('teachers', 'teacher_id')->where('tenant_id', $user->tenant_id),
            ],
            'topic' => ['required', 'string', 'max:160'],
            'message' => ['required', 'string', 'max:5000'],
            'preferred_at' => ['nullable', 'date', 'after_or_equal:today'],
        ]);

        DB::table('student_advising_requests')->insert([
            'tenant_id' => $user->tenant_id,
            'student_id' => $student->student_id,
            'advisor_teacher_id' => $data['advisor_teacher_id'] ?? null,
            'topic' => $data['topic'],
            'message' => $data['message'],
            'preferred_at' => $data['preferred_at'] ?? null,
            'status' => 'requested',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return back()->with('success', 'Your advising request has been submitted.');
    }
}
