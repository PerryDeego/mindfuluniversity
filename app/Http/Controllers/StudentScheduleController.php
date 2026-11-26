<?php

namespace App\Http\Controllers;

use App\Enums\TenantPermission;
use App\Models\Enrollment;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class StudentScheduleController extends Controller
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

        $enrollments = Enrollment::query()
            ->where('tenant_id', $user->tenant_id)
            ->where('student_id', $student->student_id)
            ->whereIn('enrollment_status', ['enrolled', 'completed'])
            ->whereNotNull('course_section_id')
            ->with([
                'courseSection' => fn ($query) => $query->where('tenant_id', $user->tenant_id),
                'courseSection.course' => fn ($query) => $query->where('tenant_id', $user->tenant_id),
                'courseSection.teacher' => fn ($query) => $query->where('tenant_id', $user->tenant_id),
                'courseSection.academicTerm' => fn ($query) => $query->where('tenant_id', $user->tenant_id),
            ])
            ->get();

        $timetable = $enrollments
            ->where('enrollment_status', 'enrolled')
            ->map(function (Enrollment $enrollment) {
                $section = $enrollment->courseSection;

                $days = $section !== null && is_array($section->schedule_days)
                    ? $section->schedule_days
                    : [];
                $examDates = $section !== null && is_array($section->exam_dates)
                    ? $section->exam_dates
                    : [];

                return [
                    'section_id' => $section?->id,
                    'course' => $section === null ? 'Course' : $section->course->course_name,
                    'section_name' => $section?->section_name,
                    'teacher' => $section === null
                        ? ''
                        : trim($section->teacher->first_name.' '.$section->teacher->last_name),
                    'days' => $days,
                    'start_time' => $section?->start_time,
                    'end_time' => $section?->end_time,
                    'room' => $section?->room_number,
                    'delivery_mode' => $section?->delivery_mode,
                    'meeting_url' => $section?->meeting_url,
                    'exam_dates' => $examDates,
                ];
            })
            ->filter(fn (array $row) => $row['section_id'] !== null)
            ->values();

        $events = [];

        foreach ($enrollments as $enrollment) {
            $section = $enrollment->courseSection;
            $term = $section?->academicTerm;
            if ($term === null) {
                continue;
            }

            $events[] = $this->calendarEvent(
                'term',
                "{$term->name} begins",
                substr((string) $term->start_date, 0, 10),
                'Academic term start',
            );
            $events[] = $this->calendarEvent(
                'term',
                "{$term->name} ends",
                substr((string) $term->end_date, 0, 10),
                'Academic term end',
            );
            if ($term->registration_closes_at !== null) {
                $events[] = $this->calendarEvent(
                    'registration',
                    'Registration closes',
                    substr((string) $term->registration_closes_at, 0, 10),
                    $term->name,
                );
            }

            $examDates = is_array($section->exam_dates) ? $section->exam_dates : [];
            foreach ($examDates as $examDate) {
                $events[] = $this->calendarEvent(
                    'exam',
                    "{$section->course->course_name} exam",
                    substr((string) $examDate, 0, 10),
                    $section->section_name ?? 'Exam',
                );
            }
        }

        if ($user->hasTenantPermission(TenantPermission::ViewAssignments)) {
            $sectionIds = $enrollments->pluck('course_section_id');
            $dueAssignments = DB::table('assignments as a')
                ->join('course_sections as cs', function ($join) use ($user) {
                    $join->on('cs.id', '=', 'a.course_section_id')
                        ->where('cs.tenant_id', '=', $user->tenant_id);
                })
                ->join('courses as c', function ($join) use ($user) {
                    $join->on('c.course_id', '=', 'cs.course_id')
                        ->where('c.tenant_id', '=', $user->tenant_id);
                })
                ->where('a.tenant_id', $user->tenant_id)
                ->whereNotNull('a.due_at')
                ->whereIn('a.course_section_id', $sectionIds)
                ->orderBy('a.due_at')
                ->limit(30)
                ->get(['a.title', 'a.due_at', 'c.course_name']);

            foreach ($dueAssignments as $assignment) {
                $events[] = $this->calendarEvent(
                    'assignment',
                    (string) $assignment->title,
                    substr((string) $assignment->due_at, 0, 10),
                    (string) $assignment->course_name,
                );
            }
        }

        if ($user->hasTenantPermission(TenantPermission::ViewCommunications)) {
            $campusEvents = DB::table('campus_posts')
                ->where('tenant_id', $user->tenant_id)
                ->whereNotNull('starts_at')
                ->where('starts_at', '>=', now()->startOfMonth())
                ->orderBy('starts_at')
                ->limit(30)
                ->get(['title', 'starts_at', 'ends_at']);

            foreach ($campusEvents as $event) {
                $events[] = $this->calendarEvent(
                    'campus',
                    (string) $event->title,
                    substr((string) $event->starts_at, 0, 10),
                    $event->ends_at === null
                        ? 'Campus event'
                        : 'Through '.substr((string) $event->ends_at, 0, 10),
                );
            }
        }

        if ($user->hasTenantPermission(TenantPermission::ViewAdvising)) {
            $appointments = DB::table('student_advising_requests')
                ->where('tenant_id', $user->tenant_id)
                ->where('student_id', $student->student_id)
                ->whereNotNull('scheduled_at')
                ->orderBy('scheduled_at')
                ->get(['topic', 'scheduled_at']);

            foreach ($appointments as $appointment) {
                $events[] = $this->calendarEvent(
                    'advising',
                    (string) $appointment->topic,
                    substr((string) $appointment->scheduled_at, 0, 10),
                    'Advising appointment',
                );
            }
        }

        usort($events, fn (array $left, array $right) => strcmp((string) $left['date'], (string) $right['date']));

        $attendance = [];
        if ($user->hasTenantPermission(TenantPermission::ViewAttendance)) {
            $attendance = DB::table('student_attendance')
                ->where('tenant_id', $user->tenant_id)
                ->where('student_id', $student->student_id)
                ->orderByDesc('recorded_on')
                ->limit(20)
                ->get(['id', 'course_section_id', 'recorded_on', 'status', 'minutes_late', 'notes'])
                ->map(function (object $record) use ($enrollments): array {
                    $attendanceEnrollment = $enrollments->firstWhere('course_section_id', $record->course_section_id);
                    $attendanceSection = $attendanceEnrollment?->courseSection;

                    return [
                        'id' => (int) $record->id,
                        'course' => $attendanceSection === null
                            ? 'Course'
                            : $attendanceSection->course->course_name,
                        'recorded_on' => $record->recorded_on,
                        'status' => $record->status,
                        'minutes_late' => $record->minutes_late === null ? null : (int) $record->minutes_late,
                        'notes' => $record->notes,
                    ];
                });
        }

        return Inertia::render('student-portal/schedule', [
            'student' => [
                'name' => "{$student->first_name} {$student->last_name}",
                'grade' => $student->grade,
            ],
            'timetable' => $timetable,
            'events' => array_values(array_filter($events, fn (array $event) => $event['date'] !== null)),
            'attendance' => $attendance,
        ]);
    }

    /**
     * @return array{type: string, title: string, date: string|null, detail: string}
     */
    private function calendarEvent(string $type, string $title, ?string $date, string $detail): array
    {
        return [
            'type' => $type,
            'title' => $title,
            'date' => $date,
            'detail' => $detail,
        ];
    }
}
