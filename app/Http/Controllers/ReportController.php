<?php

namespace App\Http\Controllers;

use App\Models\AcademicTerm;
use App\Models\CourseSection;
use App\Models\Enrollment;
use App\Models\Student;
use Illuminate\Database\Query\Builder;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ReportController extends Controller
{
    public function index(Request $request): Response
    {
        $tenantId = Auth::user()->tenant_id;
        $termId = $this->validatedTermId($request, $tenantId);
        $enrollments = Enrollment::query()
            ->where('tenant_id', $tenantId)
            ->when($termId, fn ($query) => $query->whereHas('courseSection', fn ($sectionQuery) => $sectionQuery
                ->where('academic_term_id', $termId)
                ->where('tenant_id', $tenantId)));

        $sections = CourseSection::query()
            ->where('tenant_id', $tenantId)
            ->when($termId, fn ($query) => $query->where('academic_term_id', $termId))
            ->withCount([
                'enrollments as enrolled_count' => fn ($query) => $query
                    ->where('enrollment_status', 'enrolled'),
                'enrollments as waitlisted_count' => fn ($query) => $query
                    ->where('enrollment_status', 'waitlisted'),
            ])
            ->get(['delivery_mode', 'max_capacity']);

        $capacity = $sections->filter(fn (CourseSection $section) => $section->max_capacity !== null);
        $totalCapacity = (int) $capacity->sum('max_capacity');
        $capacityUsed = (int) $capacity->sum('enrolled_count');
        $deliveryModes = $sections
            ->groupBy('delivery_mode')
            ->map(fn ($modeSections, $mode) => [
                'mode' => $mode,
                'sections' => $modeSections->count(),
                'enrolled' => (int) $modeSections->sum('enrolled_count'),
            ])
            ->values();

        $performance = DB::table('enrollments as e')
            ->join('courses as c', 'c.course_id', '=', 'e.course_id')
            ->where('e.tenant_id', $tenantId)
            ->where('c.tenant_id', $tenantId)
            ->when($termId, fn (Builder $query) => $query->whereExists(function (Builder $subquery) use ($termId, $tenantId) {
                $subquery->selectRaw('1')
                    ->from('course_sections as cs')
                    ->whereColumn('cs.id', 'e.course_section_id')
                    ->where('cs.tenant_id', $tenantId)
                    ->where('cs.academic_term_id', $termId);
            }))
            ->select('c.course_id as course_id', 'c.course_name as course_name')
            ->selectRaw("SUM(CASE WHEN e.enrollment_status = 'enrolled' THEN 1 ELSE 0 END) as enrolled")
            ->selectRaw("SUM(CASE WHEN e.enrollment_status = 'waitlisted' THEN 1 ELSE 0 END) as waitlisted")
            ->selectRaw("SUM(CASE WHEN e.enrollment_status = 'completed' THEN 1 ELSE 0 END) as completed")
            ->groupBy('c.course_id', 'c.course_name')
            ->orderByDesc('enrolled')
            ->limit(8)
            ->get();

        return Inertia::render('reports/Index', [
            'terms' => AcademicTerm::query()
                ->where('tenant_id', $tenantId)
                ->orderByDesc('start_date')
                ->get(['id', 'name']),
            'filters' => ['term_id' => $termId],
            'stats' => [
                'students' => Student::query()->where('tenant_id', $tenantId)->count(),
                'courses' => DB::table('courses')->where('tenant_id', $tenantId)->count(),
                'sections' => $sections->count(),
                'enrolled' => (clone $enrollments)->where('enrollment_status', 'enrolled')->count(),
                'waitlisted' => (clone $enrollments)->where('enrollment_status', 'waitlisted')->count(),
                'completed' => (clone $enrollments)->where('enrollment_status', 'completed')->count(),
                'dropped' => (clone $enrollments)->where('enrollment_status', 'dropped')->count(),
                'capacityUtilization' => $totalCapacity > 0
                    ? (int) round(min($capacityUsed, $totalCapacity) / $totalCapacity * 100)
                    : null,
            ],
            'deliveryModes' => $deliveryModes,
            'coursePerformance' => $performance->map(fn (object $course) => [
                'id' => (int) $course->course_id,
                'name' => $course->course_name,
                'enrolled' => (int) $course->enrolled,
                'waitlisted' => (int) $course->waitlisted,
                'completed' => (int) $course->completed,
            ]),
        ]);
    }

    public function export(Request $request): StreamedResponse
    {
        $tenantId = Auth::user()->tenant_id;
        $termId = $this->validatedTermId($request, $tenantId);
        $query = $this->enrollmentExportQuery($tenantId, $termId);

        return response()->streamDownload(function () use ($query): void {
            $output = fopen('php://output', 'w');
            fputcsv($output, [
                'Enrollment ID',
                'Student',
                'Course',
                'Section',
                'Academic term',
                'Delivery mode',
                'Status',
                'Enrollment date',
            ]);

            $query->chunkById(500, function ($rows) use ($output): void {
                foreach ($rows as $row) {
                    fputcsv($output, [
                        $row->enrollment_id,
                        trim(($row->first_name ?? '').' '.($row->last_name ?? '')),
                        $row->course_name,
                        $row->section_name,
                        $row->term_name,
                        $row->delivery_mode,
                        $row->enrollment_status,
                        $row->enrollment_date,
                    ]);
                }
            }, 'e.enrollment_id', 'enrollment_id');

            fclose($output);
        }, 'mindful-university-enrollments.csv', [
            'Content-Type' => 'text/csv; charset=UTF-8',
        ]);
    }

    private function validatedTermId(Request $request, int $tenantId): ?int
    {
        $validated = $request->validate([
            'term_id' => ['nullable', 'integer', 'exists:academic_terms,id'],
        ]);
        $termId = isset($validated['term_id']) ? (int) $validated['term_id'] : null;

        if ($termId !== null) {
            abort_unless(
                AcademicTerm::query()
                    ->where('tenant_id', $tenantId)
                    ->whereKey($termId)
                    ->exists(),
                404,
            );
        }

        return $termId;
    }

    private function enrollmentExportQuery(int $tenantId, ?int $termId): Builder
    {
        return DB::table('enrollments as e')
            ->leftJoin('students as s', 's.student_id', '=', 'e.student_id')
            ->leftJoin('courses as c', function ($join) use ($tenantId) {
                $join->on('c.course_id', '=', 'e.course_id')
                    ->where('c.tenant_id', '=', $tenantId);
            })
            ->leftJoin('course_sections as cs', function ($join) use ($tenantId) {
                $join->on('cs.id', '=', 'e.course_section_id')
                    ->where('cs.tenant_id', '=', $tenantId);
            })
            ->leftJoin('academic_terms as t', 't.id', '=', 'cs.academic_term_id')
            ->where('e.tenant_id', $tenantId)
            ->when($termId, fn (Builder $query) => $query->where('cs.academic_term_id', $termId))
            ->select([
                'e.enrollment_id',
                'e.enrollment_status',
                'e.enrollment_date',
                's.first_name',
                's.last_name',
                'c.course_name',
                'cs.section_name',
                'cs.delivery_mode',
                't.name as term_name',
            ]);
    }
}
