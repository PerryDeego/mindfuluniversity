<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class GradingScaleController extends Controller
{
    public function edit(): Response
    {
        /** @var User $user */
        $user = Auth::user();

        return Inertia::render('grading-scale/edit', [
            'scale' => DB::table('tenant_grading_scales')
                ->where('tenant_id', $user->tenant_id)
                ->orderByDesc('minimum_percent')
                ->get(['letter_grade', 'minimum_percent', 'gpa_points'])
                ->map(fn (object $grade) => [
                    'letter_grade' => $grade->letter_grade,
                    'minimum_percent' => (float) $grade->minimum_percent,
                    'gpa_points' => (float) $grade->gpa_points,
                ]),
        ]);
    }

    public function update(Request $request): RedirectResponse
    {
        /** @var User $user */
        $user = Auth::user();
        $request->merge([
            'scale' => collect($request->input('scale', []))
                ->map(function ($grade) {
                    if (! is_array($grade)) {
                        return $grade;
                    }

                    $grade['letter_grade'] = strtoupper(trim((string) ($grade['letter_grade'] ?? '')));

                    return $grade;
                })
                ->all(),
        ]);
        $data = $request->validate([
            'scale' => ['required', 'array', 'min:2', 'max:20'],
            'scale.*.letter_grade' => ['required', 'string', 'max:12', 'distinct'],
            'scale.*.minimum_percent' => ['required', 'numeric', 'min:0', 'max:100', 'distinct'],
            'scale.*.gpa_points' => ['required', 'numeric', 'min:0', 'max:4'],
        ]);
        if ((float) collect($data['scale'])->min('minimum_percent') !== 0.0) {
            throw ValidationException::withMessages([
                'scale' => 'The grading scale must include a lowest threshold of 0%.',
            ]);
        }

        DB::transaction(function () use ($data, $user): void {
            DB::table('tenant_grading_scales')->where('tenant_id', $user->tenant_id)->delete();
            DB::table('tenant_grading_scales')->insert(array_map(
                fn (array $grade) => [
                    'tenant_id' => $user->tenant_id,
                    'letter_grade' => trim($grade['letter_grade']),
                    'minimum_percent' => $grade['minimum_percent'],
                    'gpa_points' => $grade['gpa_points'],
                    'created_at' => now(),
                    'updated_at' => now(),
                ],
                $data['scale'],
            ));
        });

        return back()->with('success', 'School grading scale updated.');
    }
}
