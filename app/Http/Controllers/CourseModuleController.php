<?php

namespace App\Http\Controllers;

use App\Enums\TenantPermission;
use App\Models\Course;
use App\Models\CourseModule;
use App\Models\CourseSection;
use App\Models\Enrollment;
use App\Models\Lesson;
use App\Models\LessonProgress;
use App\Models\Student;
use App\Models\Teacher;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class CourseModuleController extends Controller
{
    public function index(int $courseId): Response
    {
        $course = $this->managedCourse($courseId);
        $course->load('modules.lessons');

        return Inertia::render('course-modules/index', [
            'course' => [
                'id' => $course->course_id,
                'name' => $course->course_name,
            ],
            'modules' => $course->modules->map(fn (CourseModule $module) => [
                'id' => $module->id,
                'title' => $module->title,
                'description' => $module->description,
                'position' => $module->position,
                'lessons' => $module->lessons->map(fn (Lesson $lesson) => [
                    'id' => $lesson->id,
                    'title' => $lesson->title,
                    'lessonType' => $lesson->lesson_type,
                    'contentUrl' => $lesson->content_url,
                    'content' => $lesson->content,
                    'durationMinutes' => $lesson->duration_minutes,
                    'position' => $lesson->position,
                ]),
            ]),
        ]);
    }

    public function storeModule(Request $request, int $courseId): RedirectResponse
    {
        $course = $this->managedCourse($courseId);
        $validated = $request->validate([
            'title' => 'required|string|max:120',
            'description' => 'nullable|string|max:5000',
            'position' => 'nullable|integer|min:1',
        ]);
        $validated['position'] ??= (int) $course->modules()->max('position') + 1;

        $course->modules()->create($validated);

        return back()->with('success', 'Module created.');
    }

    public function updateModule(Request $request, int $moduleId): RedirectResponse
    {
        $module = $this->moduleForTenant($moduleId);
        $this->managedCourse($module->course_id);
        $module->update($request->validate([
            'title' => 'required|string|max:120',
            'description' => 'nullable|string|max:5000',
            'position' => 'required|integer|min:1',
        ]));

        return back()->with('success', 'Module updated.');
    }

    public function destroyModule(int $moduleId): RedirectResponse
    {
        $module = $this->moduleForTenant($moduleId);
        $this->managedCourse($module->course_id);

        if ($module->lessons()->whereHas('progress')->exists()) {
            return back()->withErrors([
                'module' => 'This module has lesson progress. Remove its lessons only after preserving the learner records.',
            ]);
        }

        $module->delete();

        return back()->with('success', 'Module deleted.');
    }

    public function storeLesson(Request $request, int $moduleId): RedirectResponse
    {
        $module = $this->moduleForTenant($moduleId);
        $this->managedCourse($module->course_id);
        $validated = $this->validatedLesson($request);
        $validated['position'] ??= (int) $module->lessons()->max('position') + 1;

        $module->lessons()->create($validated);

        return back()->with('success', 'Lesson created.');
    }

    public function updateLesson(Request $request, int $lessonId): RedirectResponse
    {
        $lesson = $this->lessonForTenant($lessonId);
        $this->managedCourse($lesson->courseModule->course_id);
        $lesson->update($this->validatedLesson($request, true));

        return back()->with('success', 'Lesson updated.');
    }

    public function destroyLesson(int $lessonId): RedirectResponse
    {
        $lesson = $this->lessonForTenant($lessonId);
        $this->managedCourse($lesson->courseModule->course_id);

        if ($lesson->progress()->exists()) {
            return back()->withErrors([
                'lesson' => 'This lesson has learner progress and cannot be deleted.',
            ]);
        }

        $lesson->delete();

        return back()->with('success', 'Lesson deleted.');
    }

    public function learn(int $sectionId, ?int $lessonId = null): Response
    {
        $user = Auth::user();
        $student = Student::query()
            ->where('tenant_id', $user->tenant_id)
            ->where('user_id', $user->id)
            ->firstOrFail();
        $section = $this->enrolledOnDemandSection($sectionId, $student);
        $modules = $section->course->modules()
            ->with(['lessons' => fn ($query) => $query
                ->with(['progress' => fn ($progressQuery) => $progressQuery
                    ->where('student_id', $student->student_id)])])
            ->get();
        $lessons = $modules->flatMap(fn (CourseModule $module) => $module->lessons);

        $selectedLesson = $lessonId === null
            ? $lessons->first()
            : $lessons->firstWhere('id', $lessonId);

        abort_if($lessonId !== null && $selectedLesson === null, 404);

        $completedCount = $lessons->filter(fn (Lesson $lesson) => $lesson->progress->contains(
            fn (LessonProgress $progress) => $progress->completed_at !== null,
        ))->count();
        $moduleData = $modules->map(fn (CourseModule $module) => [
                'id' => $module->id,
                'title' => $module->title,
                'lessons' => $module->lessons->map(fn (Lesson $lesson) => [
                    'id' => $lesson->id,
                    'title' => $lesson->title,
                    'lessonType' => $lesson->lesson_type,
                    'durationMinutes' => $lesson->duration_minutes,
                    'completed' => $lesson->progress->contains(
                        fn (LessonProgress $progress) => $progress->completed_at !== null,
                    ),
                ]),
            ]);

        return Inertia::render('course-modules/player', [
            'section' => [
                'id' => $section->id,
                'name' => $section->section_name,
                'term' => $section->academicTerm->name,
            ],
            'course' => [
                'id' => $section->course->course_id,
                'name' => $section->course->course_name,
            ],
            'modules' => $moduleData,
            'lesson' => $selectedLesson ? [
                'id' => $selectedLesson->id,
                'title' => $selectedLesson->title,
                'lessonType' => $selectedLesson->lesson_type,
                'contentUrl' => $selectedLesson->content_url,
                'content' => $selectedLesson->content,
                'durationMinutes' => $selectedLesson->duration_minutes,
                'completed' => $selectedLesson->progress->contains(
                    fn (LessonProgress $progress) => $progress->completed_at !== null,
                ),
            ] : null,
            'completedLessons' => $completedCount,
            'totalLessons' => $lessons->count(),
            'progressPercent' => $lessons->isEmpty()
                ? 0
                : (int) round($completedCount / $lessons->count() * 100),
        ]);
    }

    public function updateProgress(Request $request, int $sectionId, int $lessonId): RedirectResponse
    {
        $user = Auth::user();
        $student = Student::query()
            ->where('tenant_id', $user->tenant_id)
            ->where('user_id', $user->id)
            ->firstOrFail();
        $section = $this->enrolledOnDemandSection($sectionId, $student);
        $lesson = Lesson::query()
            ->whereHas('courseModule', fn (Builder $query) => $query
                ->where('course_id', $section->course_id))
            ->findOrFail($lessonId);
        $validated = $request->validate(['completed' => 'required|boolean']);

        LessonProgress::query()->updateOrCreate(
            [
                'student_id' => $student->student_id,
                'lesson_id' => $lesson->id,
            ],
            [
                'completed_at' => $validated['completed'] ? now() : null,
            ],
        );

        return back()->with('success', 'Lesson progress saved.');
    }

    private function validatedLesson(Request $request, bool $updating = false): array
    {
        return $request->validate([
            'title' => 'required|string|max:160',
            'lesson_type' => ['required', Rule::in(['video', 'reading', 'file', 'link'])],
            'content_url' => [
                'nullable',
                'url:http,https',
                'max:2048',
                'required_if:lesson_type,video,file,link',
            ],
            'content' => [
                'nullable',
                'string',
                'required_if:lesson_type,reading',
            ],
            'duration_minutes' => 'nullable|integer|min:1|max:65535',
            'position' => $updating ? 'required|integer|min:1' : 'nullable|integer|min:1',
        ]);
    }

    private function managedCourse(int $courseId): Course
    {
        /** @var User $user */
        $user = Auth::user();
        $course = Course::query()
            ->where('tenant_id', $user->tenant_id)
            ->findOrFail($courseId);

        abort_unless($user->hasTenantPermission(TenantPermission::ManageCourseContent), 403);

        if ($user->hasTenantPermission(TenantPermission::ManageUsers)) {
            return $course;
        }

        $teacher = Teacher::query()
            ->where('tenant_id', $user->tenant_id)
            ->where('user_id', $user->id)
            ->first();

        abort_unless(
            $teacher !== null && (
                (int) $course->teacher_id === $teacher->teacher_id ||
                CourseSection::query()
                    ->where('tenant_id', $user->tenant_id)
                    ->where('course_id', $course->course_id)
                    ->where('teacher_id', $teacher->teacher_id)
                    ->exists()
            ),
            403,
        );

        return $course;
    }

    private function moduleForTenant(int $moduleId): CourseModule
    {
        return CourseModule::query()
            ->whereHas('course', fn (Builder $query) => $query
                ->where('tenant_id', Auth::user()->tenant_id))
            ->with('course')
            ->findOrFail($moduleId);
    }

    private function lessonForTenant(int $lessonId): Lesson
    {
        return Lesson::query()
            ->whereHas('courseModule.course', fn (Builder $query) => $query
                ->where('tenant_id', Auth::user()->tenant_id))
            ->with('courseModule')
            ->findOrFail($lessonId);
    }

    private function enrolledOnDemandSection(int $sectionId, Student $student): CourseSection
    {
        return CourseSection::query()
            ->where('tenant_id', Auth::user()->tenant_id)
            ->where('delivery_mode', 'on_demand')
            ->whereHas('enrollments', fn (Builder $query) => $query
                ->where('student_id', $student->student_id)
                ->where('enrollment_status', 'enrolled'))
            ->with(['course', 'academicTerm'])
            ->findOrFail($sectionId);
    }
}
