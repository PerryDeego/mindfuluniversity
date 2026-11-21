<?php

namespace App\Http\Controllers;

use App\Models\Student;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class FinanceController extends Controller
{
    public function index(): Response
    {
        /** @var User $user */
        $user = Auth::user();
        $payments = DB::table('student_payments')
            ->select('invoice_id')
            ->selectRaw('SUM(amount_cents) as paid_cents')
            ->where('tenant_id', $user->tenant_id)
            ->groupBy('invoice_id');
        $invoices = DB::table('student_invoices as i')
            ->leftJoinSub($payments, 'p', fn ($join) => $join->on('p.invoice_id', '=', 'i.id'))
            ->join('students as s', function ($join) use ($user) {
                $join->on('s.student_id', '=', 'i.student_id')
                    ->where('s.tenant_id', '=', $user->tenant_id);
            })
            ->where('i.tenant_id', $user->tenant_id)
            ->orderBy('i.due_at')
            ->get([
                'i.id',
                'i.invoice_number',
                'i.description',
                'i.amount_cents',
                'i.due_at',
                'p.paid_cents',
                's.student_id',
                's.first_name',
                's.last_name',
            ])
            ->map(fn (object $invoice) => [
                'id' => (int) $invoice->id,
                'student_id' => (int) $invoice->student_id,
                'student' => trim($invoice->first_name.' '.$invoice->last_name),
                'number' => $invoice->invoice_number,
                'description' => Crypt::decryptString($invoice->description),
                'amount_cents' => (int) $invoice->amount_cents,
                'paid_cents' => min((int) ($invoice->paid_cents ?? 0), (int) $invoice->amount_cents),
                'due_at' => $invoice->due_at,
            ]);

        $billed = (int) $invoices->sum('amount_cents');
        $collected = (int) $invoices->sum('paid_cents');
        $monthlyProjection = $invoices
            ->filter(fn (array $invoice) => $invoice['due_at'] !== null)
            ->groupBy(fn (array $invoice) => substr($invoice['due_at'], 0, 7))
            ->map(fn ($items) => (int) $items->sum(
                fn (array $invoice) => max(0, $invoice['amount_cents'] - $invoice['paid_cents']),
            ))
            ->sortKeys()
            ->take(6);

        return Inertia::render('finance/index', [
            'stats' => [
                'billed_cents' => $billed,
                'collected_cents' => $collected,
                'outstanding_cents' => max(0, $billed - $collected),
                'collection_rate' => $billed > 0 ? round($collected / $billed * 100, 1) : 0,
            ],
            'projection' => $monthlyProjection->map(fn (int $amount, string $month) => [
                'month' => $month,
                'outstanding_cents' => $amount,
            ])->values(),
            'students' => Student::query()
                ->where('tenant_id', $user->tenant_id)
                ->orderBy('last_name')
                ->orderBy('first_name')
                ->get(['student_id', 'first_name', 'last_name'])
                ->map(fn (Student $student) => [
                    'id' => $student->student_id,
                    'name' => "{$student->first_name} {$student->last_name}",
                ]),
            'invoices' => $invoices,
            'canManageFinance' => $user->hasTenantPermission('finance.manage'),
        ]);
    }

    public function storeInvoice(Request $request): RedirectResponse
    {
        /** @var User $user */
        $user = Auth::user();
        $data = $request->validate([
            'student_id' => [
                'required',
                'integer',
                Rule::exists('students', 'student_id')->where('tenant_id', $user->tenant_id),
            ],
            'description' => ['required', 'string', 'max:200'],
            'amount' => ['required', 'numeric', 'decimal:0,2', 'gt:0', 'max:10000000'],
            'due_at' => ['nullable', 'date'],
        ]);

        DB::table('student_invoices')->insert([
            'tenant_id' => $user->tenant_id,
            'student_id' => $data['student_id'],
            'invoice_number' => 'MU-'.now()->format('Ym').'-'.Str::upper(Str::random(8)),
            'description' => Crypt::encryptString($data['description']),
            'amount_cents' => (int) round((float) $data['amount'] * 100),
            'due_at' => $data['due_at'] ?? null,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return back()->with('success', 'Student invoice created.');
    }

    public function storePayment(Request $request, int $invoiceId): RedirectResponse
    {
        /** @var User $user */
        $user = Auth::user();
        $data = $request->validate([
            'amount' => ['required', 'numeric', 'decimal:0,2', 'gt:0', 'max:10000000'],
            'reference' => ['nullable', 'string', 'max:100'],
        ]);
        $amountCents = (int) round((float) $data['amount'] * 100);

        DB::transaction(function () use ($invoiceId, $user, $data, $amountCents): void {
            $invoice = DB::table('student_invoices')
                ->where('tenant_id', $user->tenant_id)
                ->where('id', $invoiceId)
                ->lockForUpdate()
                ->first();
            abort_if($invoice === null, 404);

            $paid = (int) DB::table('student_payments')
                ->where('tenant_id', $user->tenant_id)
                ->where('invoice_id', $invoiceId)
                ->sum('amount_cents');
            $outstanding = (int) $invoice->amount_cents - $paid;
            if ($amountCents > $outstanding) {
                throw ValidationException::withMessages([
                    'amount' => 'Payment cannot exceed the remaining invoice balance.',
                ]);
            }

            DB::table('student_payments')->insert([
                'tenant_id' => $user->tenant_id,
                'invoice_id' => $invoiceId,
                'amount_cents' => $amountCents,
                'received_at' => now(),
                'reference' => $data['reference'] ?? null,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        });

        return back()->with('success', 'Payment recorded.');
    }
}
