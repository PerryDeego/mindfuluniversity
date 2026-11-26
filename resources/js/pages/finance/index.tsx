import { Head, useForm } from '@inertiajs/react';
import { ArrowDownToLine, CircleDollarSign, Wallet } from 'lucide-react';
import { type FormEvent } from 'react';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';

interface Student { id: number; name: string }
interface Invoice {
    id: number;
    student_id: number;
    student: string;
    number: string;
    description: string;
    amount_cents: number;
    paid_cents: number;
    due_at: string | null;
}
interface Props {
    stats: { billed_cents: number; collected_cents: number; outstanding_cents: number; collection_rate: number };
    projection: Array<{ month: string; outstanding_cents: number }>;
    students: Student[];
    invoices: Invoice[];
    canManageFinance: boolean;
}

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Financial reporting', href: '/finance' }];
const currency = (amount: number) => new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD' }).format(amount / 100);
const inputClass = 'h-10 w-full rounded-md border bg-background px-3 text-sm';

function PaymentForm({ invoice }: { invoice: Invoice }) {
    const balance = Math.max(0, invoice.amount_cents - invoice.paid_cents);
    const form = useForm({ amount: '', reference: '' });
    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        form.post(`/finance/invoices/${invoice.id}/payments`, { preserveScroll: true, onSuccess: () => form.reset() });
    };

    return (
        <form onSubmit={submit} className="flex flex-wrap items-end gap-2">
            <label className="text-xs">Payment amount
                <input type="number" min="0.01" max={(balance / 100).toFixed(2)} step="0.01" value={form.data.amount} onChange={(event) => form.setData('amount', event.target.value)} required disabled={balance === 0} className={`${inputClass} mt-1 w-32`} />
            </label>
            <label className="text-xs">Reference
                <input value={form.data.reference} onChange={(event) => form.setData('reference', event.target.value)} maxLength={100} className={`${inputClass} mt-1 w-40`} />
            </label>
            <button type="submit" disabled={form.processing || balance === 0} className="h-10 rounded-md border px-3 text-sm font-medium hover:bg-muted disabled:opacity-50">Record payment</button>
            {form.errors.amount && <span className="basis-full text-xs text-destructive">{form.errors.amount}</span>}
        </form>
    );
}

export default function FinanceIndex({ stats, projection, students, invoices, canManageFinance }: Props) {
    const form = useForm({ student_id: '', description: '', amount: '', due_at: '' });
    const createInvoice = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        form.post('/finance/invoices', { preserveScroll: true, onSuccess: () => form.reset() });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Financial reporting" />
            <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 p-4 sm:p-6">
                <header className="flex flex-wrap items-end justify-between gap-4 rounded-3xl bg-gradient-to-r from-ink via-ink-raised to-crimson-soft p-6 text-white shadow-xl">
                    <div><p className="text-sm font-medium text-gold">Administration · Finance</p><h1 className="mt-1 text-2xl font-semibold">Financial reporting</h1><p className="mt-2 text-sm text-white/80">Live collection, receivables, and payment activity across your school.</p></div>
                    <button type="button" onClick={() => window.print()} className="print-hidden inline-flex h-10 items-center gap-2 rounded-lg border border-white/20 bg-white/10 px-4 text-sm font-semibold"><ArrowDownToLine className="size-4" />Print report</button>
                </header>

                <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {[
                        ['Billed', stats.billed_cents],
                        ['Collected', stats.collected_cents],
                        ['Outstanding', stats.outstanding_cents],
                    ].map(([label, amount]) => <article key={label} className="rounded-2xl border bg-card p-5 shadow-sm">
                        <div className="flex items-center justify-between"><p className="text-sm text-muted-foreground">{label}</p><CircleDollarSign className="size-5 text-primary" /></div>
                        <p className="mt-4 text-3xl font-semibold">{currency(Number(amount))}</p>
                    </article>)}
                    <article className="rounded-2xl border bg-card p-5 shadow-sm">
                        <div className="flex items-center justify-between"><p className="text-sm text-muted-foreground">Collection rate</p><Wallet className="size-5 text-primary" /></div>
                        <p className="mt-4 text-3xl font-semibold">{stats.collection_rate}%</p>
                        <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-gold" style={{ width: `${Math.min(100, stats.collection_rate)}%` }} /></div>
                    </article>
                </section>

                <section className="grid gap-5 lg:grid-cols-[0.8fr_1.2fr]">
                    {canManageFinance && <form onSubmit={createInvoice} className="space-y-4 rounded-2xl border bg-card p-5 shadow-sm">
                        <h2 className="font-semibold">Create student invoice</h2>
                        <label className="block text-sm font-medium">Student
                            <select value={form.data.student_id} onChange={(event) => form.setData('student_id', event.target.value)} required className={`${inputClass} mt-1`}>
                                <option value="">Select student</option>
                                {students.map((student) => <option key={student.id} value={student.id}>{student.name}</option>)}
                            </select>
                        </label>
                        <label className="block text-sm font-medium">Description<input value={form.data.description} onChange={(event) => form.setData('description', event.target.value)} maxLength={200} required className={`${inputClass} mt-1`} /></label>
                        <div className="grid gap-3 sm:grid-cols-2">
                            <label className="block text-sm font-medium">Amount (USD)<input type="number" min="0.01" step="0.01" value={form.data.amount} onChange={(event) => form.setData('amount', event.target.value)} required className={`${inputClass} mt-1`} /></label>
                            <label className="block text-sm font-medium">Due date<input type="date" value={form.data.due_at} onChange={(event) => form.setData('due_at', event.target.value)} className={`${inputClass} mt-1`} /></label>
                        </div>
                        {Object.values(form.errors).map((error) => <p key={error} className="text-sm text-destructive">{error}</p>)}
                        <button type="submit" disabled={form.processing || students.length === 0} className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-50">Create invoice</button>
                    </form>}

                    <section className="rounded-2xl border bg-card p-5 shadow-sm">
                        <h2 className="font-semibold">Receivables outlook</h2>
                        <p className="mt-1 text-sm text-muted-foreground">Outstanding invoice balances grouped by due month.</p>
                        <div className="mt-5 space-y-4">
                            {projection.map((month) => {
                                const maximum = Math.max(...projection.map((item) => item.outstanding_cents), 1);
                                return <div key={month.month}>
                                    <div className="flex justify-between gap-3 text-sm"><span>{new Date(`${month.month}-01T00:00:00`).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</span><strong>{currency(month.outstanding_cents)}</strong></div>
                                    <div className="mt-1 h-2 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary" style={{ width: `${month.outstanding_cents / maximum * 100}%` }} /></div>
                                </div>;
                            })}
                            {projection.length === 0 && <p className="text-sm text-muted-foreground">Add due dates to invoices to see the receivables outlook.</p>}
                        </div>
                    </section>
                </section>

                <section className="rounded-2xl border bg-card p-5 shadow-sm">
                    <h2 className="text-lg font-semibold">Invoices &amp; collections</h2>
                    <div className="mt-4 divide-y">
                        {invoices.map((invoice) => <article key={invoice.id} className="space-y-3 py-4">
                            <div className="flex flex-wrap items-start justify-between gap-3">
                                <div><h3 className="font-medium">{invoice.description} · {invoice.student}</h3><p className="text-xs text-muted-foreground">{invoice.number}{invoice.due_at ? ` · Due ${invoice.due_at}` : ''}</p></div>
                                <p className="text-sm font-semibold">{currency(Math.max(0, invoice.amount_cents - invoice.paid_cents))} outstanding <span className="font-normal text-muted-foreground">of {currency(invoice.amount_cents)}</span></p>
                            </div>
                            {canManageFinance && <PaymentForm invoice={invoice} />}
                        </article>)}
                        {invoices.length === 0 && <p className="py-8 text-center text-sm text-muted-foreground">No invoices have been created.</p>}
                    </div>
                </section>
            </main>
        </AppLayout>
    );
}
