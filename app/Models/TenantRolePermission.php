<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class TenantRolePermission extends Model
{
    protected $fillable = [
        'permission',
    ];

    public $timestamps = false;

    /**
     * @return BelongsTo<TenantRole, $this>
     */
    public function tenantRole(): BelongsTo
    {
        return $this->belongsTo(TenantRole::class);
    }
}
