<?php

namespace App\Http\Controllers;

use App\Models\Tenant;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rule;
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
                'address_line_2' => $tenant->address_line_2,
                'city' => $tenant->city,
                'state_province' => $tenant->state_province,
                'postal_code' => $tenant->postal_code,
                'country' => $tenant->country,
                'graduation_credits_required' => $tenant->graduation_credits_required,
            ],
        ]);
    }

    public function update(Request $request): RedirectResponse
    {
        $addressFields = [
            'address',
            'address_line_2',
            'city',
            'state_province',
            'postal_code',
            'country',
        ];

        $addressProvided = collect($addressFields)
            ->contains(fn (string $field): bool => filled($request->input($field)));

        $requiredWithAddress = Rule::requiredIf($addressProvided);

        $validated = $request->validate([
            'school_name' => ['required', 'string', 'max:100'],
            'address' => ['nullable', 'string', 'max:200', $requiredWithAddress],
            'address_line_2' => ['nullable', 'string', 'max:200'],
            'city' => ['nullable', 'string', 'max:100', $requiredWithAddress],
            'state_province' => ['nullable', 'string', 'max:100', $requiredWithAddress],
            'postal_code' => ['nullable', 'string', 'max:20', $requiredWithAddress],
            'country' => ['nullable', 'string', 'max:100', $requiredWithAddress],
            'graduation_credits_required' => ['required', 'integer', 'min:1', 'max:300'],
        ], [
            'address.required' => 'A street address is required when an address is provided.',
            'city.required' => 'A city is required when an address is provided.',
            'state_province.required' => 'A state or province is required when an address is provided.',
            'postal_code.required' => 'A ZIP or postal code is required when an address is provided.',
            'country.required' => 'A country is required when an address is provided.',
        ]);

        foreach ($addressFields as $field) {
            if (($validated[$field] ?? null) === '') {
                $validated[$field] = null;
            }
        }

        Tenant::query()
            ->where('tenant_id', Auth::user()->tenant_id)
            ->firstOrFail()
            ->update($validated);

        return back()->with('success', 'School profile updated.');
    }
}
