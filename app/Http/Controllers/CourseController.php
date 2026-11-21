<?php

namespace App\Http\Controllers;

use App\Enums\TenantPermission;
use App\Models\Course;
use App\Models\CourseSection;
use App\Models\Teacher;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class CourseController extends Controller
{
    public function index()
    {
        $tenantId = Auth::user()->tenant_id;
        $courses = Course::query()
            ->where('tenant_id', $tenantId)
            ->orderBy('course_name')
            ->get();

        return Inertia::render('course/index', [
            'courses' => $courses,
            'canCreateCourse' => Auth::user()->hasTenantPermission(TenantPermission::CreateCourses),
            'canUpdateCourse' => Auth::user()->hasTenantPermission(TenantPermission::UpdateCourses),
            'canDeleteCourse' => Auth::user()->hasTenantPermission(TenantPermission::DeleteCourses),
            'teachers' => Teacher::query()
                ->where('tenant_id', $tenantId)
                ->orderBy('last_name')
                ->orderBy('first_name')
                ->get(['teacher_id', 'first_name', 'last_name']),
        ]);
    }

    public function show(int $id)
    {
        /** @var User $user */
        $user = Auth::user();
        $tenantId = $user->tenant_id;
        $course = Course::query()
            ->where('tenant_id', $tenantId)
            ->findOrFail($id);
        $teacher = Teacher::query()
            ->where('tenant_id', $tenantId)
            ->where('user_id', $user->id)
            ->first();
        $canManageCourseContent = $user->hasTenantPermission(TenantPermission::ManageCourseContent)
            && ($user->hasTenantPermission(TenantPermission::ManageUsers)
                || ($teacher !== null && (
                    (int) $course->teacher_id === $teacher->teacher_id
                    || CourseSection::query()
                        ->where('tenant_id', $tenantId)
                        ->where('course_id', $course->course_id)
                        ->where('teacher_id', $teacher->teacher_id)
                        ->exists()
                )));

        return Inertia::render('course/show', [
            'course' => $course,
            'canEditCourse' => $user->hasTenantPermission(TenantPermission::UpdateCourses),
            'canManageCourseContent' => $canManageCourseContent,
            'teachers' => Teacher::query()
                ->where('tenant_id', $tenantId)
                ->orderBy('last_name')
                ->orderBy('first_name')
                ->get(['teacher_id', 'first_name', 'last_name']),
        ]);
    }

    public function store(Request $request)
    {
        $tenantId = Auth::user()->tenant_id;
        $validated = $request->validate([
            'course_name' => 'required|string|max:100',
            'teacher_id' => [
                'required',
                'integer',
                Rule::exists('teachers', 'teacher_id')->where('tenant_id', $tenantId),
            ],
            'credit_hours' => ['required', 'numeric', 'gt:0', 'max:30'],
        ]);

        $validated['tenant_id'] = $tenantId;
        Course::create($validated);

        return redirect()->route('courses.index')->with('success', 'Course created successfully.');
    }

    public function update(Request $request, int $id)
    {
        $tenantId = Auth::user()->tenant_id;
        $validated = $request->validate([
            'course_name' => 'required|string|max:100',
            'teacher_id' => [
                'required',
                'integer',
                Rule::exists('teachers', 'teacher_id')->where('tenant_id', $tenantId),
            ],
            'credit_hours' => ['required', 'numeric', 'gt:0', 'max:30'],
        ]);

        $course = Course::query()
            ->where('tenant_id', $tenantId)
            ->findOrFail($id);

        $course->update($validated);

        return redirect()->route('courses.index')->with('success', 'Course updated successfully.');
    }

    public function destroy(int $id)
    {
        $course = Course::query()
            ->where('tenant_id', Auth::user()->tenant_id)
            ->findOrFail($id);

        $course->delete();

        return redirect()->route('courses.index')->with('success', 'Course deleted successfully.');
    }
}
