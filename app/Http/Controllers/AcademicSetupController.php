<?php

namespace App\Http\Controllers;

use App\Enums\TenantPermission;
use App\Models\AcademicTerm;
use App\Models\Course;
use App\Models\CourseSection;
use App\Models\Teacher;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class AcademicSetupController extends Controller
{
    public function index(): Response
    {
        $user = Auth::user();
        $tenantId = $user->tenant_id;

        return Inertia::render('academic-sections/index', [
            'terms' => AcademicTerm::query()
                ->where('tenant_id', $tenantId)
                ->withCount('sections')
                ->orderByDesc('start_date')
                ->get(),
            'courses' => Course::query()
                ->where('tenant_id', $tenantId)
                ->orderBy('course_name')
                ->get(['course_id', 'course_name']),
            'teachers' => Teacher::query()
                ->where('tenant_id', $tenantId)
                ->orderBy('last_name')
                ->orderBy('first_name')
                ->get(['teacher_id', 'first_name', 'last_name']),
            'sections' => CourseSection::query()
                ->where('tenant_id', $tenantId)
                ->with(['course:course_id,course_name', 'teacher:teacher_id,first_name,last_name', 'academicTerm:id,name'])
                ->withCount([
                    'enrollments as enrolled_count' => fn ($query) => $query
                        ->where('enrollment_status', 'enrolled'),
                    'enrollments as waitlist_count' => fn ($query) => $query
                        ->where('enrollment_status', 'waitlisted'),
                ])
                ->orderByDesc('created_at')
                ->get(),
            'canManageTerms' => $user->hasTenantPermission(TenantPermission::ManageTerms),
            'canManageSections' => $user->hasTenantPermission(TenantPermission::ManageSections),
        ]);
    }

    public function storeTerm(Request $request): RedirectResponse
    {
        $tenantId = Auth::user()->tenant_id;
        $validated = $request->validate([
            'name' => [
                'required',
                'string',
                'max:100',
                Rule::unique('academic_terms', 'name')->where('tenant_id', $tenantId),
            ],
            'start_date' => ['required', 'date'],
            'end_date' => ['required', 'date', 'after_or_equal:start_date'],
            'registration_opens_at' => ['nullable', 'date'],
            'registration_closes_at' => ['nullable', 'date', 'after_or_equal:registration_opens_at'],
            'is_active' => ['required', 'boolean'],
        ]);

        AcademicTerm::create([...$validated, 'tenant_id' => $tenantId]);

        return back()->with('success', 'Academic term created.');
    }

    public function updateTerm(Request $request, int $termId): RedirectResponse
    {
        $tenantId = Auth::user()->tenant_id;
        $term = AcademicTerm::query()->where('tenant_id', $tenantId)->findOrFail($termId);
        $validated = $request->validate([
            'name' => [
                'required',
                'string',
                'max:100',
                Rule::unique('academic_terms', 'name')
                    ->where('tenant_id', $tenantId)
                    ->ignore($term->id),
            ],
            'start_date' => ['required', 'date'],
            'end_date' => ['required', 'date', 'after_or_equal:start_date'],
            'registration_opens_at' => ['nullable', 'date'],
            'registration_closes_at' => ['nullable', 'date', 'after_or_equal:registration_opens_at'],
            'is_active' => ['required', 'boolean'],
        ]);

        $term->update($validated);

        return back()->with('success', 'Academic term updated.');
    }

    public function destroyTerm(int $termId): RedirectResponse
    {
        $term = AcademicTerm::query()
            ->where('tenant_id', Auth::user()->tenant_id)
            ->findOrFail($termId);

        if ($term->sections()->exists()) {
            return back()->withErrors(['term' => 'Remove or move this term’s sections before deleting it.']);
        }

        $term->delete();

        return back()->with('success', 'Academic term deleted.');
    }

    public function storeSection(Request $request): RedirectResponse
    {
        $tenantId = Auth::user()->tenant_id;
        $validated = $this->validateSection($request, $tenantId);
        CourseSection::create([...$validated, 'tenant_id' => $tenantId]);

        return back()->with('success', 'Course section created.');
    }

    public function updateSection(Request $request, int $sectionId): RedirectResponse
    {
        $tenantId = Auth::user()->tenant_id;
        $section = CourseSection::query()->where('tenant_id', $tenantId)->findOrFail($sectionId);
        $section->update($this->validateSection($request, $tenantId));

        return back()->with('success', 'Course section updated.');
    }

    public function destroySection(int $sectionId): RedirectResponse
    {
        $section = CourseSection::query()
            ->where('tenant_id', Auth::user()->tenant_id)
            ->findOrFail($sectionId);

        if ($section->enrollments()->whereIn('enrollment_status', ['enrolled', 'waitlisted'])->exists()) {
            return back()->withErrors([
                'section' => 'A section with enrolled or waitlisted students cannot be deleted.',
            ]);
        }

        $section->delete();

        return back()->with('success', 'Course section deleted.');
    }

    /**
     * @return array<string, mixed>
     */
    private function validateSection(Request $request, int $tenantId): array
    {
        $deliveryModes = ['in_person', 'online_live', 'on_demand', 'hybrid'];
        $scheduledModes = 'in_person,online_live,hybrid';

        return $request->validate([
            'course_id' => [
                'required',
                'integer',
                Rule::exists('courses', 'course_id')->where('tenant_id', $tenantId),
            ],
            'academic_term_id' => [
                'required',
                'integer',
                Rule::exists('academic_terms', 'id')->where('tenant_id', $tenantId),
            ],
            'teacher_id' => [
                'required',
                'integer',
                Rule::exists('teachers', 'teacher_id')->where('tenant_id', $tenantId),
            ],
            'section_name' => ['nullable', 'string', 'max:80'],
            'delivery_mode' => ['required', Rule::in($deliveryModes)],
            'schedule_days' => ['nullable', 'array', "required_if:delivery_mode,{$scheduledModes}"],
            'schedule_days.*' => ['string', Rule::in(['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'])],
            'start_time' => ['nullable', 'date_format:H:i', "required_if:delivery_mode,{$scheduledModes}"],
            'end_time' => ['nullable', 'date_format:H:i', 'after:start_time', "required_if:delivery_mode,{$scheduledModes}"],
            'meeting_url' => ['nullable', 'url', 'max:2048', 'required_if:delivery_mode,online_live,hybrid'],
            'max_capacity' => ['nullable', 'integer', 'min:1'],
            'room_number' => ['nullable', 'string', 'max:80'],
            'exam_dates' => ['nullable', 'array', 'max:20'],
            'exam_dates.*' => ['date'],
        ]);
    }
}
