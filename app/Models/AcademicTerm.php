<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

class AcademicTerm extends Model
{
    protected $fillable = [
        'tenant_id',
        'name',
        'start_date',
        'end_date',
        'registration_opens_at',
        'registration_closes_at',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'start_date' => 'date',
            'end_date' => 'date',
            'registration_opens_at' => 'datetime',
            'registration_closes_at' => 'datetime',
            'is_active' => 'boolean',
        ];
    }

    /**
     * @return HasMany<CourseSection, $this>
     */
    public function sections(): HasMany
    {
        return $this->hasMany(CourseSection::class);
    }

    public function registrationIsOpen(): bool
    {
        $now = now();

        return $this->is_active
            && ($this->registration_opens_at === null || $now->greaterThanOrEqualTo($this->registration_opens_at))
            && ($this->registration_closes_at === null || $now->lessThanOrEqualTo($this->registration_closes_at));
    }
}
