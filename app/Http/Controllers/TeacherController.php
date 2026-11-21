<?php

namespace App\Http\Controllers;

use App\Models\Teacher;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class TeacherController extends Controller
{
    public function index(): Response
    {
        $teachers = Teacher::query()
            ->where('tenant_id', Auth::user()->tenant_id)
            ->with('user:id,name,email')
            ->orderBy('last_name')
            ->orderBy('first_name')
            ->get();

        return Inertia::render('teacher/index', [
            'teachers' => $teachers,
            'users' => User::query()
                ->where('tenant_id', Auth::user()->tenant_id)
                ->orderBy('name')
                ->get(['id', 'name', 'email']),
        ]);
    }

    public function show(int $id): Response
    {
        $teacher = Teacher::query()
            ->where('tenant_id', Auth::user()->tenant_id)
            ->with('user:id,name,email')
            ->findOrFail($id);

        return Inertia::render('teacher/show', [
            'teacher' => $teacher,
        ]);
    }

    public function edit(int $id): Response
    {
        $teacher = Teacher::query()
            ->where('tenant_id', Auth::user()->tenant_id)
            ->findOrFail($id);

        return Inertia::render('teacher/update', [
            'teacher' => $teacher,
            'users' => User::query()
                ->where('tenant_id', Auth::user()->tenant_id)
                ->with('teacher:teacher_id,user_id')
                ->orderBy('name')
                ->get(['id', 'name', 'email']),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $tenantId = Auth::user()->tenant_id;
        $validated = $request->validate([
            'first_name' => 'required|string|max:50',
            'last_name' => 'required|string|max:50',
            'subject' => 'required|string|max:100',
            'user_id' => [
                'nullable',
                'integer',
                Rule::exists('users', 'id')->where('tenant_id', $tenantId),
                Rule::unique('teachers', 'user_id'),
            ],
        ]);

        $validated['tenant_id'] = $tenantId;
        Teacher::create($validated);

        return redirect()->route('teachers.index')->with('success', 'Teacher created successfully.');
    }

    public function update(Request $request, int $id): RedirectResponse
    {
        $tenantId = Auth::user()->tenant_id;
        $teacher = Teacher::query()
            ->where('tenant_id', $tenantId)
            ->findOrFail($id);

        $validated = $request->validate([
            'first_name' => 'required|string|max:50',
            'last_name' => 'required|string|max:50',
            'subject' => 'required|string|max:100',
            'user_id' => [
                'nullable',
                'integer',
                Rule::exists('users', 'id')->where('tenant_id', $tenantId),
                Rule::unique('teachers', 'user_id')->ignore($teacher->teacher_id, 'teacher_id'),
            ],
        ]);

        $teacher->update($validated);

        return redirect()->route('teachers.index')->with('success', 'Teacher updated successfully.');
    }

    public function destroy(int $id): RedirectResponse
    {
        $teacher = Teacher::query()
            ->where('tenant_id', Auth::user()->tenant_id)
            ->findOrFail($id);
        $teacher->delete();

        return redirect()->route('teachers.index')->with('success', 'Teacher deleted successfully.');
    }
}
