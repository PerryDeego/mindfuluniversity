<?php

namespace App\Http\Controllers;

use App\Enums\TenantPermission;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class StudentTuitionController extends Controller
{
    /**
     * Student-facing tuition balances and payment history.
     *
     * The authenticated user's tenant_id is used in every query: the student
     * profile is resolved by (tenant_id, user_id), invoices and payments are
     * restricted to that student_id AND tenant_id, and joins/subqueries carry
     * the tenant_id as well.
     */
    public function index(): Response|RedirectResponse
    {
        /** @var User $user */
        $user = Auth::user();
        $student = $user->studentProfile();

        if (! $student) {
            return redirect()->route('my-classes.index')->withErrors([
                'student' => 'Your account is not linked to a student profile. Please contact your school administrator.',
            ]);
        }

        $payments = DB::table('student_payments')
            ->where('tenant_id', $user->tenant_id)
            ->select('invoice_id')
            ->selectRaw('SUM(amount_cents) as paid_cents')
            ->groupBy('invoice_id');

        $invoices = DB::table('student_invoices as i')
            ->leftJoinSub($payments, 'p', fn ($join) => $join->on('p.invoice_id', '=', 'i.id'))
            ->where('i.tenant_id', $user->tenant_id)
            ->where('i.student_id', $student->student_id)
            ->orderBy('i.due_at')
            ->get([
                'i.id',
                'i.invoice_number',
                'i.description',
                'i.amount_cents',
                'i.due_at',
                'p.paid_cents',
            ])
            ->map(fn (object $invoice): array => [
                'id' => (int) $invoice->id,
                'number' => $invoice->invoice_number,
                'description' => Crypt::decryptString($invoice->description),
                'amount_cents' => (int) $invoice->amount_cents,
                'paid_cents' => min((int) ($invoice->paid_cents ?? 0), (int) $invoice->amount_cents),
                'balance_cents' => max(0, (int) $invoice->amount_cents - (int) ($invoice->paid_cents ?? 0)),
                'due_at' => $invoice->due_at,
            ]);

        $history = DB::table('student_payments as p')
            ->join('student_invoices as i', function ($join) use ($student, $user) {
                $join->on('p.invoice_id', '=', 'i.id')
                    ->where('i.tenant_id', '=', $user->tenant_id)
                    ->where('i.student_id', '=', $student->student_id);
            })
            ->where('p.tenant_id', $user->tenant_id)
            ->orderByDesc('p.received_at')
            ->limit(20)
            ->get([
                'p.id',
                'p.amount_cents',
                'p.received_at',
                'p.reference',
                'i.invoice_number',
            ])
            ->map(fn (object $payment): array => [
                'id' => (int) $payment->id,
                'invoice_number' => $payment->invoice_number,
                'amount_cents' => (int) $payment->amount_cents,
                'received_at' => $payment->received_at,
                'reference' => $payment->reference,
            ]);

        $billed = (int) $invoices->sum('amount_cents');
        $paid = (int) $invoices->sum('paid_cents');

        $financialAid = [];
        if ($user->hasTenantPermission(TenantPermission::ViewFinancialAid)) {
            $financialAid = DB::table('student_financial_awards')
                ->where('tenant_id', $user->tenant_id)
                ->where('student_id', $student->student_id)
                ->orderByDesc('awarded_at')
                ->get([
                    'id', 'award_type', 'title', 'status', 'amount_cents',
                    'requirements', 'awarded_at', 'disbursed_at',
                ])
                ->map(fn (object $award): array => [
                    'id' => (int) $award->id,
                    'type' => $award->award_type,
                    'title' => $award->title,
                    'status' => $award->status,
                    'amount_cents' => (int) $award->amount_cents,
                    'requirements' => $award->requirements,
                    'awarded_at' => $award->awarded_at,
                    'disbursed_at' => $award->disbursed_at,
                ]);
        }

        $paymentPlans = [];
        if ($user->hasTenantPermission(TenantPermission::ViewPaymentPlans)) {
            $paymentPlans = DB::table('student_payment_plans')
                ->where('tenant_id', $user->tenant_id)
                ->where('student_id', $student->student_id)
                ->orderByDesc('starts_at')
                ->get([
                    'id', 'title', 'status', 'total_cents', 'installment_cents',
                    'installments_count', 'paid_installments', 'next_due_at',
                ])
                ->map(fn (object $plan): array => [
                    'id' => (int) $plan->id,
                    'title' => $plan->title,
                    'status' => $plan->status,
                    'total_cents' => (int) $plan->total_cents,
                    'installment_cents' => (int) $plan->installment_cents,
                    'installments_count' => (int) $plan->installments_count,
                    'paid_installments' => (int) $plan->paid_installments,
                    'next_due_at' => $plan->next_due_at,
                ]);
        }

        return Inertia::render('student-portal/tuition', [
            'student' => [
                'name' => "{$student->first_name} {$student->last_name}",
                'grade' => $student->grade,
            ],
            'summary' => [
                'billed_cents' => $billed,
                'paid_cents' => $paid,
                'balance_cents' => max(0, $billed - $paid),
                'invoice_count' => $invoices->count(),
            ],
            'invoices' => $invoices,
            'payments' => $history,
            'financialAid' => $financialAid,
            'paymentPlans' => $paymentPlans,
        ]);
    }

    /**
     * Record a payment against one of the student's own invoices.
     */
    public function pay(Request $request, int $invoiceId): RedirectResponse
    {
        /** @var User $user */
        $user = Auth::user();
        $student = $user->studentProfileOrFail();

        $data = $request->validate([
            'amount' => ['required', 'numeric', 'decimal:0,2', 'gt:0', 'max:10000000'],
            'reference' => ['nullable', 'string', 'max:100'],
        ]);
        $amountCents = (int) round((float) $data['amount'] * 100);

        DB::transaction(function () use ($invoiceId, $user, $student, $data, $amountCents): void {
            // The invoice must belong to both the current tenant and the
            // authenticated student; an id from another tenant/student is a 404.
            $invoice = DB::table('student_invoices')
                ->where('tenant_id', $user->tenant_id)
                ->where('id', $invoiceId)
                ->where('student_id', $student->student_id)
                ->lockForUpdate()
                ->first();
            abort_if($invoice === null, 404);

            $paid = (int) DB::table('student_payments')
                ->where('tenant_id', $user->tenant_id)
                ->where('invoice_id', $invoice->id)
                ->sum('amount_cents');
            $balance = (int) $invoice->amount_cents - $paid;

            if ($amountCents > $balance) {
                throw ValidationException::withMessages([
                    'amount' => 'Payment cannot exceed the remaining invoice balance.',
                ]);
            }

            DB::table('student_payments')->insert([
                'tenant_id' => $user->tenant_id,
                'invoice_id' => $invoice->id,
                'amount_cents' => $amountCents,
                'received_at' => now(),
                'reference' => $data['reference'] ?? null,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        });

        return back()->with('success', 'Your payment has been submitted.');
    }
}
