<?php

namespace App\Models;

use App\Models\Concerns\BelongsToTenant;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * @property int $id
 * @property int $tenant_id
 * @property int $course_id
 * @property int $academic_term_id
 * @property int $teacher_id
 * @property string|null $section_name
 * @property string $delivery_mode
 * @property array<int, string>|null $schedule_days
 * @property string|null $start_time
 * @property string|null $end_time
 * @property string|null $meeting_url
 * @property int|null $max_capacity
 * @property string|null $room_number
 * @property array<int, string>|null $exam_dates
 * @property int|null $enrolled_count
 * @property int|null $waitlist_count
 */
class CourseSection extends Model
{
    use BelongsToTenant;

    protected $fillable = [
        'tenant_id',
        'course_id',
        'academic_term_id',
        'teacher_id',
        'section_name',
        'delivery_mode',
        'schedule_days',
        'start_time',
        'end_time',
        'meeting_url',
        'max_capacity',
        'room_number',
        'exam_dates',
    ];

    protected function casts(): array
    {
        return [
            'schedule_days' => 'array',
            'exam_dates' => 'array',
            'max_capacity' => 'integer',
        ];
    }

    /**
     * @return BelongsTo<Course, $this>
     */
    public function course(): BelongsTo
    {
        return $this->belongsTo(Course::class, 'course_id', 'course_id');
    }

    /**
     * @return BelongsTo<AcademicTerm, $this>
     */
    public function academicTerm(): BelongsTo
    {
        return $this->belongsTo(AcademicTerm::class);
    }

    /**
     * @return BelongsTo<Teacher, $this>
     */
    public function teacher(): BelongsTo
    {
        return $this->belongsTo(Teacher::class, 'teacher_id', 'teacher_id');
    }

    /**
     * @return HasMany<Enrollment, $this>
     */
    public function enrollments(): HasMany
    {
        return $this->hasMany(Enrollment::class, 'course_section_id');
    }
}
