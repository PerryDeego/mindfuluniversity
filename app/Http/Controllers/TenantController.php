<?php

namespace App\Http\Controllers;

use App\Models\Tenant;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

class TenantController extends Controller
{
    public function edit(): Response
    {
        $tenant = Tenant::query()->findOrFail(Auth::user()->tenant_id);

        return Inertia::render('tenant/edit', [
            'tenant' => [
                'tenant_id' => $tenant->tenant_id,
                'school_name' => $tenant->school_name,
                'address' => $tenant->address,
                'graduation_credits_required' => $tenant->graduation_credits_required,
            ],
        ]);
    }

    public function update(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'school_name' => ['required', 'string', 'max:100'],
            'address' => ['nullable', 'string', 'max:200'],
            'graduation_credits_required' => ['required', 'integer', 'min:1', 'max:300'],
        ]);

        Tenant::query()
            ->where('tenant_id', Auth::user()->tenant_id)
            ->firstOrFail()
            ->update($validated);

        return back()->with('success', 'School profile updated.');
    }
}
