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

class StudentRecordsController extends Controller
{
    private const DOCUMENT_TYPES = [
        'Enrollment verification',
        'Unofficial transcript',
        'Official transcript',
        'Fee receipt',
        'Student ID card',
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

        $holds = [];
        if ($user->hasTenantPermission(TenantPermission::ViewHolds)) {
            $holds = DB::table('student_holds')
                ->where('tenant_id', $user->tenant_id)
                ->where('student_id', $student->student_id)
                ->orderByDesc('due_at')
                ->get([
                    'id', 'type', 'title', 'details', 'severity',
                    'resolution_steps', 'due_at', 'resolved_at',
                ])
                ->map(fn (object $hold): array => [
                    'id' => (int) $hold->id,
                    'type' => $hold->type,
                    'title' => $hold->title,
                    'details' => $hold->details,
                    'severity' => $hold->severity,
                    'resolution_steps' => $hold->resolution_steps,
                    'due_at' => $hold->due_at,
                    'is_open' => $hold->resolved_at === null,
                ]);
        }

        $documents = [];
        if ($user->hasTenantPermission(TenantPermission::ViewDocuments)) {
            $documents = DB::table('student_document_requests')
                ->where('tenant_id', $user->tenant_id)
                ->where('student_id', $student->student_id)
                ->orderByDesc('requested_at')
                ->get(['id', 'document_type', 'purpose', 'status', 'notes', 'requested_at', 'fulfilled_at'])
                ->map(fn (object $document): array => [
                    'id' => (int) $document->id,
                    'type' => $document->document_type,
                    'purpose' => $document->purpose,
                    'status' => $document->status,
                    'notes' => $document->notes,
                    'requested_at' => $document->requested_at,
                    'fulfilled_at' => $document->fulfilled_at,
                ]);
        }

        return Inertia::render('student-portal/records', [
            'student' => [
                'id' => $student->student_id,
                'first_name' => $student->first_name,
                'last_name' => $student->last_name,
                'preferred_name' => $student->preferred_name,
                'grade' => $student->grade,
                'phone' => $student->phone,
                'address_line_1' => $student->address_line_1,
                'address_line_2' => $student->address_line_2,
                'city' => $student->city,
                'state_province' => $student->state_province,
                'postal_code' => $student->postal_code,
                'country' => $student->country,
                'emergency_contact_name' => $student->emergency_contact_name,
                'emergency_contact_relationship' => $student->emergency_contact_relationship,
                'emergency_contact_phone' => $student->emergency_contact_phone,
                'email' => $student->user?->email,
            ],
            'holds' => $holds,
            'documents' => $documents,
            'can' => [
                'update_profile' => $user->hasTenantPermission(TenantPermission::UpdateStudentProfile),
                'request_document' => $user->hasTenantPermission(TenantPermission::RequestDocuments),
            ],
            'documentTypes' => self::DOCUMENT_TYPES,
        ]);
    }

    public function updateProfile(Request $request): RedirectResponse
    {
        /** @var User $user */
        $user = Auth::user();
        $student = $user->studentProfileOrFail();

        $addressFields = ['address_line_1', 'address_line_2', 'city', 'state_province', 'postal_code', 'country'];
        $hasAddress = collect($addressFields)->contains(fn (string $field) => $request->filled($field));

        $rules = [
            'first_name' => ['required', 'string', 'max:50'],
            'last_name' => ['required', 'string', 'max:50'],
            'preferred_name' => ['nullable', 'string', 'max:80'],
            'phone' => ['nullable', 'string', 'max:40'],
            'address_line_1' => ['nullable', 'string', 'max:160'],
            'address_line_2' => ['nullable', 'string', 'max:160'],
            'city' => ['nullable', 'string', 'max:80'],
            'state_province' => ['nullable', 'string', 'max:80'],
            'postal_code' => ['nullable', 'string', 'max:20'],
            'country' => ['nullable', 'string', 'max:80'],
            'emergency_contact_name' => ['nullable', 'string', 'max:120'],
            'emergency_contact_relationship' => ['nullable', 'string', 'max:60'],
            'emergency_contact_phone' => ['nullable', 'string', 'max:40'],
        ];

        if ($hasAddress) {
            foreach (['address_line_1', 'city', 'state_province', 'postal_code', 'country'] as $field) {
                $rules[$field][] = Rule::requiredIf($hasAddress);
            }
        }

        $student->update($request->validate($rules));

        return back()->with('success', 'Your personal details have been updated.');
    }

    public function requestDocument(Request $request): RedirectResponse
    {
        /** @var User $user */
        $user = Auth::user();
        $student = $user->studentProfileOrFail();

        $data = $request->validate([
            'document_type' => ['required', Rule::in(self::DOCUMENT_TYPES)],
            'purpose' => ['nullable', 'string', 'max:160'],
        ]);

        DB::table('student_document_requests')->insert([
            'tenant_id' => $user->tenant_id,
            'student_id' => $student->student_id,
            'document_type' => $data['document_type'],
            'purpose' => $data['purpose'] ?? null,
            'status' => 'requested',
            'requested_at' => now(),
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return back()->with('success', 'Your document request has been submitted.');
    }
}
