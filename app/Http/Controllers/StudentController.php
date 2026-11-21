<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

use App\Models\Student;
use App\Models\User;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class StudentController extends Controller
{
    public function index()
    {
        $students = Student::query()
            ->where('tenant_id', Auth::user()->tenant_id)
            ->with('user:id,name,email')
            ->orderBy('last_name')
            ->orderBy('first_name')
            ->get();

        return Inertia::render('student/index', [
            'students' => $students,
            'users' => User::query()
                ->where('tenant_id', Auth::user()->tenant_id)
                ->orderBy('name')
                ->get(['id', 'name', 'email']),
        ]);
    }

    public function show(int $id)
    {
        $student = Student::query()
            ->where('tenant_id', Auth::user()->tenant_id)
            ->with('user:id,name,email')
            ->findOrFail($id);

        return Inertia::render('student/show', [
            'student' => $student,
            'users' => User::query()
                ->where('tenant_id', Auth::user()->tenant_id)
                ->whereNotIn('id', Student::query()
                    ->whereNotNull('user_id')
                    ->where('student_id', '!=', $student->student_id)
                    ->select('user_id'))
                ->orderBy('name')
                ->get(['id', 'name', 'email']),
        ]);
    }

    public function store(Request $request)
    {
        $tenantId = Auth::user()->tenant_id;
        $validated = $request->validate([
            'first_name' => 'required|string|max:50',
            'last_name' => 'required|string|max:50',
            'grade' => 'required|string|max:10',
            'user_id' => [
                'nullable',
                'integer',
                Rule::exists('users', 'id')->where('tenant_id', $tenantId),
                Rule::unique('students', 'user_id'),
            ],
        ]);

        $validated['tenant_id'] = $tenantId;
        Student::create($validated);

        return redirect()->route('students.index')->with('success', 'Student created successfully.');
    }

    public function update(Request $request, int $id)
    {
        $tenantId = Auth::user()->tenant_id;
        $student = Student::query()
            ->where('tenant_id', $tenantId)
            ->findOrFail($id);

        $validated = $request->validate([
            'first_name' => 'required|string|max:50',
            'last_name' => 'required|string|max:50',
            'grade' => 'required|string|max:10',
            'user_id' => [
                'nullable',
                'integer',
                Rule::exists('users', 'id')->where('tenant_id', $tenantId),
                Rule::unique('students', 'user_id')->ignore($student->student_id, 'student_id'),
            ],
        ]);

        $student->update($validated);

        return redirect()->route('students.index')->with('success', 'Student updated successfully.');
    }

    public function destroy(int $id)
    {
        $student = Student::query()
            ->where('tenant_id', Auth::user()->tenant_id)
            ->findOrFail($id);

        $student->delete();

        return redirect()->route('students.index')->with('success', 'Student deleted successfully.');
    }
}
