<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

use App\Models\Enrollment;
use App\Models\Course;
use App\Models\Student;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class EnrollmentController extends Controller
{
    public function index()
    {
        $enrollments = Enrollment::query()
            ->where('tenant_id', Auth::user()->tenant_id)
            ->with([
                'student:student_id,first_name,last_name',
                'course:course_id,course_name',
            ])
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(fn (Enrollment $enrollment) => [
                'id' => $enrollment->enrollment_id,
                'student_id' => $enrollment->student_id,
                'course_id' => $enrollment->course_id,
                'created_at' => $enrollment->created_at,
                'student' => $enrollment->student ? [
                    'name' => trim($enrollment->student->first_name.' '.$enrollment->student->last_name),
                ] : null,
                'course' => $enrollment->course ? [
                    'name' => $enrollment->course->course_name,
                ] : null,
            ]);

        return Inertia::render('enrollment/index', [
            'enrollments' => $enrollments,
        ]);
    }

    public function show(int $id)
    {
        $enrollment = Enrollment::query()
            ->where('tenant_id', Auth::user()->tenant_id)
            ->with([
                'student:student_id,first_name,last_name',
                'course:course_id,course_name',
            ])
            ->findOrFail($id);

        return Inertia::render('enrollment/show', [
            'enrollment' => [
                'id' => $enrollment->enrollment_id,
                'student_id' => $enrollment->student_id,
                'course_id' => $enrollment->course_id,
                'created_at' => $enrollment->created_at,
                'updated_at' => $enrollment->updated_at,
                'student' => $enrollment->student ? [
                    'name' => trim($enrollment->student->first_name.' '.$enrollment->student->last_name),
                ] : null,
                'course' => $enrollment->course ? [
                    'name' => $enrollment->course->course_name,
                ] : null,
            ],
        ]);
    }

    public function create()
    {
        $tenantId = Auth::user()->tenant_id;

        return Inertia::render('enrollment/create', [
            'students' => Student::query()
                ->where('tenant_id', $tenantId)
                ->orderBy('last_name')
                ->orderBy('first_name')
                ->get()
                ->map(fn (Student $student) => [
                    'id' => $student->student_id,
                    'name' => trim($student->first_name.' '.$student->last_name),
                ]),
            'courses' => Course::query()
                ->where('tenant_id', $tenantId)
                ->orderBy('course_name')
                ->get()
                ->map(fn (Course $course) => [
                    'id' => $course->course_id,
                    'name' => $course->course_name,
                ]),
        ]);
    }

    public function edit(int $id)
    {
        $tenantId = Auth::user()->tenant_id;
        $enrollment = Enrollment::query()
            ->where('tenant_id', $tenantId)
            ->findOrFail($id);

        return Inertia::render('enrollment/update', [
            'enrollment' => [
                'id' => $enrollment->enrollment_id,
                'student_id' => $enrollment->student_id,
                'course_id' => $enrollment->course_id,
            ],
            'students' => Student::query()
                ->where('tenant_id', $tenantId)
                ->orderBy('last_name')
                ->orderBy('first_name')
                ->get()
                ->map(fn (Student $student) => [
                    'id' => $student->student_id,
                    'name' => trim($student->first_name.' '.$student->last_name),
                ]),
            'courses' => Course::query()
                ->where('tenant_id', $tenantId)
                ->orderBy('course_name')
                ->get()
                ->map(fn (Course $course) => [
                    'id' => $course->course_id,
                    'name' => $course->course_name,
                ]),
        ]);
    }

    public function store(Request $request)
    {
        $tenantId = Auth::user()->tenant_id;
        $validated = $request->validate([
            'student_id' => [
                'required',
                'integer',
                Rule::exists('students', 'student_id')->where('tenant_id', $tenantId),
            ],
            'course_id' => [
                'required',
                'integer',
                Rule::exists('courses', 'course_id')->where('tenant_id', $tenantId),
            ],
        ]);

        $validated['tenant_id'] = $tenantId;
        Enrollment::create($validated);

        return redirect()->route('enrollments.index')->with('success', 'Enrollment created successfully.');
    }

    public function update(Request $request, int $id)
    {
        $tenantId = Auth::user()->tenant_id;
        $validated = $request->validate([
            'student_id' => [
                'required',
                'integer',
                Rule::exists('students', 'student_id')->where('tenant_id', $tenantId),
            ],
            'course_id' => [
                'required',
                'integer',
                Rule::exists('courses', 'course_id')->where('tenant_id', $tenantId),
            ],
        ]);

        $enrollment = Enrollment::query()
            ->where('tenant_id', Auth::user()->tenant_id)
            ->findOrFail($id);

        $enrollment->update($validated);

        return redirect()->route('enrollments.index')->with('success', 'Enrollment updated successfully.');
    }

    public function destroy(int $id)
    {
        $enrollment = Enrollment::query()
            ->where('tenant_id', Auth::user()->tenant_id)
            ->findOrFail($id);

        $enrollment->delete();

        return redirect()->route('enrollments.index')->with('success', 'Enrollment deleted successfully.');
    }   
}
