<?php

namespace App\Models;

use App\Models\Concerns\BelongsToTenant;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Teacher extends Model
{
    use BelongsToTenant;

    protected $table = 'teachers';

    protected $primaryKey = 'teacher_id';

    public $timestamps = false;

    protected $fillable = [
        'tenant_id',
        'first_name',
        'last_name',
        'subject',
        'user_id',
    ];

    /**
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
