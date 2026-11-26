<?php

namespace App\Models;

use Database\Factories\TenantFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * @property int $tenant_id
 * @property string $school_name
 * @property string|null $address
 * @property string|null $address_line_2
 * @property string|null $city
 * @property string|null $state_province
 * @property string|null $postal_code
 * @property string|null $country
 * @property int $graduation_credits_required
 */
#[Fillable([
    'school_name',
    'address',
    'address_line_2',
    'city',
    'state_province',
    'postal_code',
    'country',
    'graduation_credits_required',
])]
class Tenant extends Model
{
    /** @use HasFactory<TenantFactory> */
    use HasFactory;

    protected $primaryKey = 'tenant_id';

    public const UPDATED_AT = null;

    private const DEFAULT_GRADING_SCALE = [
        ['A', 93, 4.0], ['A-', 90, 3.7], ['B+', 87, 3.3], ['B', 83, 3.0],
        ['B-', 80, 2.7], ['C+', 77, 2.3], ['C', 73, 2.0], ['C-', 70, 1.7],
        ['D+', 67, 1.3], ['D', 63, 1.0], ['D-', 60, 0.7], ['F', 0, 0.0],
    ];

    protected static function booted(): void
    {
        static::created(function (Tenant $tenant): void {
            if (! Schema::hasTable('tenant_grading_scales')) {
                return;
            }

            DB::table('tenant_grading_scales')->insert(array_map(
                fn (array $grade) => [
                    'tenant_id' => $tenant->tenant_id,
                    'letter_grade' => $grade[0],
                    'minimum_percent' => $grade[1],
                    'gpa_points' => $grade[2],
                    'created_at' => now(),
                    'updated_at' => now(),
                ],
                self::DEFAULT_GRADING_SCALE,
            ));
        });
    }

    /**
     * Get the users belonging to this tenant.
     *
     * @return HasMany<User, $this>
     */
    public function users(): HasMany
    {
        return $this->hasMany(User::class, 'tenant_id', 'tenant_id');
    }
}
