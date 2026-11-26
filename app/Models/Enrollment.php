<?php

namespace App\Models;

use App\Models\Concerns\BelongsToTenant;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * @property-read CourseSection|null $courseSection
 */
class Enrollment extends Model
{
    /** @use HasFactory<Factory> */
    use BelongsToTenant, HasFactory;

    protected $table = 'enrollments';

    protected $primaryKey = 'enrollment_id';

    public $timestamps = false;

    protected $fillable = [
        'tenant_id',
        'student_id',
        'course_id',
        'course_section_id',
        'enrollment_date',
        'enrollment_status',
    ];

    /**
     * @return BelongsTo<Student, $this>
     */
    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class, 'student_id', 'student_id');
    }

    /**
     * @return BelongsTo<CourseSection, $this>
     */
    public function courseSection(): BelongsTo
    {
        return $this->belongsTo(CourseSection::class, 'course_section_id');
    }

    /**
     * @return BelongsTo<Course, $this>
     */
    public function course(): BelongsTo
    {
        return $this->belongsTo(Course::class, 'course_id', 'course_id');
    }
}
