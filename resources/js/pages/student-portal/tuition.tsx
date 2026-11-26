import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { ArrowLeft, CircleDollarSign, Receipt, Wallet } from 'lucide-react';
import { type FormEvent } from 'react';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';

interface Invoice {
    id: number;
    number: string;
    description: string;
    amount_cents: number;
    paid_cents: number;
    balance_cents: number;
    due_at: string | null;
}

interface Payment {
    id: number;
    invoice_number: string;
    amount_cents: number;
    received_at: string;
    reference: string | null;
}

interface FinancialAid {
    id: number;
    type: string;
    title: string;
    status: string;
    amount_cents: number;
    requirements: string | null;
    awarded_at: string | null;
    disbursed_at: string | null;
}

interface PaymentPlan {
    id: number;
    title: string;
    status: string;
    total_cents: number;
    installment_cents: number;
    installments_count: number;
    paid_installments: number;
    next_due_at: string | null;
}

interface Props {
    student: { name: string; grade: string };
    summary: {
        billed_cents: number;
        paid_cents: number;
        balance_cents: number;
        invoice_count: number;
    };
    invoices: Invoice[];
    payments: Payment[];
    financialAid: FinancialAid[];
    paymentPlans: PaymentPlan[];
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Student center', href: '/student-center' },
    { title: 'Tuition & payments', href: '/my-tuition' },
];

const money = (cents: number) => new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency: 'USD',
}).format(cents / 100);

const inputClass = 'h-10 w-full rounded-md border bg-background px-3 text-sm';

function PaymentForm({ invoice, canPay }: { invoice: Invoice; canPay: boolean }) {
    const form = useForm({ amount: '', reference: '' });
    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        form.post(`/my-tuition/invoices/${invoice.id}/payments`, {
            preserveScroll: true,
            onSuccess: () => form.reset(),
        });
    };

    return (
        <form onSubmit={submit} className="mt-4 flex flex-wrap items-end gap-3 border-t pt-4">
            <label className="text-xs font-medium">
                Payment amount (USD)
                <input
                    type="number"
                    min="0.01"
                    max={(invoice.balance_cents / 100).toFixed(2)}
                    step="0.01"
                    value={form.data.amount}
                    onChange={(event) => form.setData('amount', event.target.value)}
                    required
                    disabled={invoice.balance_cents === 0}
                    className={`${inputClass} mt-1 w-40`}
                />
            </label>
            <label className="text-xs font-medium">
                Reference
                <input
                    value={form.data.reference}
                    onChange={(event) => form.setData('reference', event.target.value)}
                    maxLength={100}
                    placeholder="Optional"
                    className={`${inputClass} mt-1 w-48`}
                />
            </label>
            <button
                type="submit"
                disabled={form.processing || invoice.balance_cents === 0}
                className="h-10 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground disabled:opacity-50"
            >
                {form.processing ? 'Submitting…' : 'Pay balance'}
            </button>
            {form.errors.amount && <p className="basis-full text-xs text-destructive">{form.errors.amount}</p>}
            {form.errors.reference && <p className="basis-full text-xs text-destructive">{form.errors.reference}</p>}
        </form>
    );
}

export default function StudentTuition({ student, summary, invoices, payments, financialAid, paymentPlans }: Props) {
    const permissions = usePage().props.auth.permissions ?? [];
    const canPay = permissions.includes('tuition.pay');

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Tuition & payments" />
            <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 p-4 sm:p-8">
                <header className="flex flex-wrap items-end justify-between gap-4 rounded-3xl bg-gradient-to-r from-ink via-ink-raised to-crimson-soft p-6 text-white shadow-xl sm:px-8">
                    <div>
                        <p className="text-sm font-medium text-gold">Student services · {student.name}</p>
                        <h1 className="mt-1 text-2xl font-semibold">Tuition &amp; payments</h1>
                        <p className="mt-2 text-sm text-white/80">Review your invoices, pay an outstanding balance, and check payment history.</p>
                    </div>
                    <Link href="/student-center" className="inline-flex h-10 items-center gap-2 rounded-lg border border-white/20 bg-white/10 px-4 text-sm font-semibold text-white">
                        <ArrowLeft className="size-4" /> Student center
                    </Link>
                </header>

                <section className="grid gap-4 sm:grid-cols-3">
                    <article className="rounded-2xl border bg-card p-5 shadow-sm">
                        <div className="flex items-center justify-between"><p className="text-sm text-muted-foreground">Total billed</p><Receipt className="size-5 text-primary" /></div>
                        <p className="mt-4 text-3xl font-semibold">{money(summary.billed_cents)}</p>
                        <p className="mt-2 text-xs text-muted-foreground">Across {summary.invoice_count} invoice{summary.invoice_count === 1 ? '' : 's'}</p>
                    </article>
                    <article className="rounded-2xl border bg-card p-5 shadow-sm">
                        <div className="flex items-center justify-between"><p className="text-sm text-muted-foreground">Paid to date</p><CircleDollarSign className="size-5 text-primary" /></div>
                        <p className="mt-4 text-3xl font-semibold">{money(summary.paid_cents)}</p>
                    </article>
                    <article className="rounded-2xl border bg-card p-5 shadow-sm">
                        <div className="flex items-center justify-between"><p className="text-sm text-muted-foreground">Outstanding balance</p><Wallet className="size-5 text-primary" /></div>
                        <p className="mt-4 text-3xl font-semibold">{money(summary.balance_cents)}</p>
                        <p className="mt-2 text-xs text-muted-foreground">Amount currently due</p>
                    </article>
                </section>

                <section className="rounded-2xl border bg-card p-5 shadow-sm">
                    <h2 className="text-lg font-semibold">Invoices</h2>
                    <div className="mt-4 divide-y">
                        {invoices.map((invoice) => (
                            <article key={invoice.id} className="py-4">
                                <div className="flex flex-wrap items-start justify-between gap-3">
                                    <div>
                                        <p className="font-medium">{invoice.description}</p>
                                        <p className="mt-1 text-xs text-muted-foreground">
                                            {invoice.number}{invoice.due_at ? ` · Due ${invoice.due_at}` : ''}
                                        </p>
                                    </div>
                                    <div className="text-right">
                                        <p className="font-semibold">{money(invoice.balance_cents)} due</p>
                                        <p className="text-xs text-muted-foreground">of {money(invoice.amount_cents)} billed · {money(invoice.paid_cents)} paid</p>
                                    </div>
                                </div>
                                {invoice.balance_cents === 0
                                    ? <p className="mt-4 border-t pt-4 text-xs text-gold">Paid in full</p>
                                    : canPay
                                        ? <PaymentForm invoice={invoice} canPay={canPay} />
                                        : <p className="mt-4 border-t pt-4 text-xs text-muted-foreground">Contact the finance office to make a payment.</p>}
                            </article>
                        ))}
                        {invoices.length === 0 && <p className="py-8 text-center text-sm text-muted-foreground">No invoices are currently available for your account.</p>}
                    </div>
                </section>

                <section className="rounded-2xl border bg-card p-5 shadow-sm">
                    <h2 className="text-lg font-semibold">Recent payments</h2>
                    <div className="mt-4 overflow-x-auto">
                        <table className="w-full min-w-[480px] text-left text-sm">
                            <thead className="border-b bg-muted/40 text-xs uppercase tracking-wide text-muted-foreground">
                                <tr><th className="px-3 py-3">Invoice</th><th className="px-3 py-3">Date</th><th className="px-3 py-3">Reference</th><th className="px-3 py-3 text-right">Amount</th></tr>
                            </thead>
                            <tbody className="divide-y">
                                {payments.map((payment) => (
                                    <tr key={payment.id}>
                                        <td className="px-3 py-3 font-medium">{payment.invoice_number}</td>
                                        <td className="px-3 py-3 text-muted-foreground">{new Date(payment.received_at).toLocaleDateString()}</td>
                                        <td className="px-3 py-3 text-muted-foreground">{payment.reference ?? '—'}</td>
                                        <td className="px-3 py-3 text-right font-semibold">{money(payment.amount_cents)}</td>
                                    </tr>
                                ))}
                                {payments.length === 0 && <tr><td colSpan={4} className="px-3 py-10 text-center text-muted-foreground">No payments have been recorded yet.</td></tr>}
                            </tbody>
                        </table>
                    </div>
                </section>

                <div className="grid gap-6 lg:grid-cols-2">
                    <section className="rounded-2xl border bg-card p-5 shadow-sm">
                        <h2 className="text-lg font-semibold">Financial aid &amp; scholarships</h2>
                        <div className="mt-4 divide-y">
                            {financialAid.map((award) => (
                                <article key={award.id} className="py-3">
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <p className="font-medium">{award.title}</p>
                                        <span className="text-xs capitalize text-muted-foreground">{award.status}</span>
                                    </div>
                                    <p className="text-xs capitalize text-muted-foreground">{award.type} · {money(award.amount_cents)}</p>
                                    {award.requirements && <p className="mt-1 text-sm">{award.requirements}</p>}
                                    {award.disbursed_at && <p className="mt-1 text-xs text-gold">Disbursed {award.disbursed_at}</p>}
                                </article>
                            ))}
                            {financialAid.length === 0 && <p className="py-4 text-sm text-muted-foreground">No awards have been recorded yet.</p>}
                        </div>
                    </section>

                    <section className="rounded-2xl border bg-card p-5 shadow-sm">
                        <h2 className="text-lg font-semibold">Payment plans</h2>
                        <div className="mt-4 divide-y">
                            {paymentPlans.map((plan) => (
                                <article key={plan.id} className="py-3">
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <p className="font-medium">{plan.title}</p>
                                        <span className="text-xs capitalize text-muted-foreground">{plan.status}</span>
                                    </div>
                                    <p className="mt-1 text-sm">
                                        {money(plan.installment_cents)} × {plan.installments_count} · {plan.paid_installments} paid
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                        Total {money(plan.total_cents)}{plan.next_due_at ? ` · Next due ${plan.next_due_at}` : ''}
                                    </p>
                                </article>
                            ))}
                            {paymentPlans.length === 0 && <p className="py-4 text-sm text-muted-foreground">No payment plans are active.</p>}
                        </div>
                    </section>
                </div>
            </main>
        </AppLayout>
    );
}
