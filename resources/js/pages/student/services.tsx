import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { ArrowLeft, CalendarClock, ClipboardCheck, GraduationCap, LifeBuoy, MessageSquare, ShieldAlert, Wallet } from 'lucide-react';
import { type FormEvent } from 'react';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';

interface Option { id: number; label?: string; name?: string; subject?: string }
interface Row { id: number; [key: string]: unknown }

interface Props {
    student: { id: number; name: string; grade: string };
    sections: Option[];
    advisors: Option[];
    holds: Row[];
    documents: Row[];
    attendance: Row[];
    advising: Row[];
    support: Row[];
    awards: Row[];
    plans: Row[];
}

const inputClass = 'h-10 w-full rounded-md border bg-background px-3 text-sm';

export default function StudentServices({ student, sections, advisors, holds, documents, attendance, advising, support, awards, plans }: Props) {
    const permissions = usePage().props.auth.permissions ?? [];
    const can = (permission: string) => permissions.includes(permission);
    const studentId = student.id;

    const hold = useForm({ type: 'Administrative', title: '', details: '', severity: 'warning', resolution_steps: '', due_at: '' });
    const attendanceForm = useForm({ course_section_id: sections[0]?.id ? String(sections[0].id) : '', recorded_on: '', status: 'present', minutes_late: '', notes: '' });
    const advisingForm = useForm({ request_id: 0, advisor_teacher_id: advisors[0]?.id ? String(advisors[0].id) : '', scheduled_at: '', status: 'scheduled', notes: '' });
    const supportForm = useForm({ request_id: 0, status: 'resolved', response: '' });
    const documentForm = useForm({ document_id: 0, status: 'ready', notes: '' });
    const messageForm = useForm({ student_id: String(studentId), title: '', body: '' });
    const awardForm = useForm({ award_type: 'scholarship', title: '', status: 'approved', amount: '', requirements: '', awarded_at: '', disbursed_at: '' });
    const planForm = useForm({ title: '', status: 'active', total: '', installments_count: '1', starts_at: '', next_due_at: '' });

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Students', href: '/students' },
        { title: student.name, href: `/students/${studentId}` },
        { title: 'Services', href: `/students/${studentId}/services` },
    ];

    const submit = (event: FormEvent<HTMLFormElement>, action: () => void) => { event.preventDefault(); action(); };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`${student.name} · Student services`} />
            <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 p-4 sm:p-6">
                <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <p className="text-sm font-medium text-primary">Student services</p>
                        <h1 className="text-2xl font-semibold tracking-tight">{student.name}</h1>
                        <p className="text-sm text-muted-foreground">Grade {student.grade} · Manage academic and compliance records.</p>
                    </div>
                    <Link href={`/students/${studentId}`} className="inline-flex h-9 items-center gap-2 rounded-md border bg-background px-3 text-sm font-medium transition hover:bg-muted">
                        <ArrowLeft className="size-4" />
                        Back to profile
                    </Link>
                </header>

                <div className="grid gap-6 lg:grid-cols-2">
                    {can('holds.manage') && (
                        <section className="rounded-2xl border bg-card p-5 shadow-sm">
                            <h2 className="flex items-center gap-2 font-semibold"><ShieldAlert className="size-5 text-primary" />Holds</h2>
                            <form onSubmit={(event) => submit(event, () => hold.post(`/students/${studentId}/holds`, { preserveScroll: true, onSuccess: () => hold.reset('title', 'details', 'resolution_steps', 'due_at') }))} className="mt-4 space-y-3">
                                <div className="grid gap-3 sm:grid-cols-2">
                                    <label className="text-sm font-medium">Type<input className={`${inputClass} mt-1`} value={hold.data.type} onChange={(event) => hold.setData('type', event.target.value)} required /></label>
                                    <label className="text-sm font-medium">Severity<select className={`${inputClass} mt-1`} value={hold.data.severity} onChange={(event) => hold.setData('severity', event.target.value)}><option value="info">Info</option><option value="warning">Warning</option><option value="blocking">Blocking</option></select></label>
                                </div>
                                <label className="block text-sm font-medium">Title<input className={`${inputClass} mt-1`} value={hold.data.title} onChange={(event) => hold.setData('title', event.target.value)} required /></label>
                                <label className="block text-sm font-medium">Details<textarea className="mt-1 w-full rounded-md border bg-background p-2 text-sm" rows={2} value={hold.data.details} onChange={(event) => hold.setData('details', event.target.value)} /></label>
                                <label className="block text-sm font-medium">Resolution steps<textarea className="mt-1 w-full rounded-md border bg-background p-2 text-sm" rows={2} value={hold.data.resolution_steps} onChange={(event) => hold.setData('resolution_steps', event.target.value)} /></label>
                                <label className="block text-sm font-medium">Due date<input type="date" className={`${inputClass} mt-1`} value={hold.data.due_at} onChange={(event) => hold.setData('due_at', event.target.value)} /></label>
                                <button className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground" disabled={hold.processing}>Add hold</button>
                            </form>
                            <div className="mt-4 divide-y">
                                {holds.map((row) => (
                                    <div key={row.id} className="flex items-center justify-between gap-2 py-2 text-sm">
                                        <span>{String(row.title)} <span className="text-muted-foreground">· {String(row.severity)}</span></span>
                                        {row.resolved_at === null && (
                                            <button type="button" onClick={() => router.patch(`/students/${studentId}/holds/${row.id}/resolve`, {}, { preserveScroll: true })} className="text-xs font-medium text-primary hover:underline">Resolve</button>
                                        )}
                                    </div>
                                ))}
                                {holds.length === 0 && <p className="py-2 text-sm text-muted-foreground">No holds.</p>}
                            </div>
                        </section>
                    )}

                    {can('attendance.manage') && (
                        <section className="rounded-2xl border bg-card p-5 shadow-sm">
                            <h2 className="flex items-center gap-2 font-semibold"><CalendarClock className="size-5 text-primary" />Attendance</h2>
                            <form onSubmit={(event) => submit(event, () => attendanceForm.post(`/students/${studentId}/attendance`, { preserveScroll: true, onSuccess: () => attendanceForm.reset('recorded_on', 'minutes_late', 'notes') }))} className="mt-4 space-y-3">
                                <label className="block text-sm font-medium">Class
                                    <select className={`${inputClass} mt-1`} value={attendanceForm.data.course_section_id} onChange={(event) => attendanceForm.setData('course_section_id', event.target.value)} required>
                                        {sections.map((section) => <option key={section.id} value={section.id}>{section.label}</option>)}
                                    </select>
                                </label>
                                <div className="grid gap-3 sm:grid-cols-2">
                                    <label className="text-sm font-medium">Date<input type="date" className={`${inputClass} mt-1`} value={attendanceForm.data.recorded_on} onChange={(event) => attendanceForm.setData('recorded_on', event.target.value)} required /></label>
                                    <label className="text-sm font-medium">Status<select className={`${inputClass} mt-1`} value={attendanceForm.data.status} onChange={(event) => attendanceForm.setData('status', event.target.value)}><option value="present">Present</option><option value="absent">Absent</option><option value="late">Late</option><option value="excused">Excused</option></select></label>
                                </div>
                                <label className="block text-sm font-medium">Minutes late (if late)<input type="number" min={0} className={`${inputClass} mt-1`} value={attendanceForm.data.minutes_late} onChange={(event) => attendanceForm.setData('minutes_late', event.target.value)} /></label>
                                <button className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground" disabled={attendanceForm.processing || sections.length === 0}>Record attendance</button>
                            </form>
                            <div className="mt-4 divide-y">
                                {attendance.map((row) => (
                                    <p key={row.id} className="py-2 text-sm">{String(row.recorded_on)} · <span className="capitalize">{String(row.status)}</span></p>
                                ))}
                            </div>
                        </section>
                    )}

                    {can('messages.manage') && (
                        <section className="rounded-2xl border bg-card p-5 shadow-sm">
                            <h2 className="flex items-center gap-2 font-semibold"><MessageSquare className="size-5 text-primary" />Message student</h2>
                            <form onSubmit={(event) => submit(event, () => messageForm.post('/messages', { preserveScroll: true, onSuccess: () => messageForm.reset('title', 'body') }))} className="mt-4 space-y-3">
                                <label className="block text-sm font-medium">Title<input className={`${inputClass} mt-1`} value={messageForm.data.title} onChange={(event) => messageForm.setData('title', event.target.value)} required /></label>
                                <label className="block text-sm font-medium">Message<textarea className="mt-1 w-full rounded-md border bg-background p-2 text-sm" rows={3} value={messageForm.data.body} onChange={(event) => messageForm.setData('body', event.target.value)} required /></label>
                                <button className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground" disabled={messageForm.processing}>Send message</button>
                            </form>
                        </section>
                    )}

                    {can('documents.manage') && (
                        <section className="rounded-2xl border bg-card p-5 shadow-sm">
                            <h2 className="flex items-center gap-2 font-semibold"><ClipboardCheck className="size-5 text-primary" />Document requests</h2>
                            <div className="mt-4 divide-y">
                                {documents.map((row) => (
                                    <div key={row.id} className="py-3">
                                        <p className="text-sm font-medium">{String(row.document_type)} <span className="text-muted-foreground">· {String(row.status)}</span></p>
                                        <form onSubmit={(event) => submit(event, () => { documentForm.setData('document_id', Number(row.id)); documentForm.patch(`/students/${studentId}/documents/${row.id}`, { preserveScroll: true }); })} className="mt-2 flex flex-wrap gap-2">
                                            <select className="h-9 rounded-md border bg-background px-2 text-sm" value={documentForm.data.status} onChange={(event) => documentForm.setData('status', event.target.value)}><option value="requested">Requested</option><option value="processing">Processing</option><option value="ready">Ready</option><option value="fulfilled">Fulfilled</option><option value="declined">Declined</option></select>
                                            <input className="h-9 flex-1 rounded-md border bg-background px-2 text-sm" placeholder="Notes" value={documentForm.data.notes} onChange={(event) => documentForm.setData('notes', event.target.value)} />
                                            <button className="rounded-md border px-3 text-sm">Update</button>
                                        </form>
                                    </div>
                                ))}
                                {documents.length === 0 && <p className="py-2 text-sm text-muted-foreground">No document requests.</p>}
                            </div>
                        </section>
                    )}

                    {can('advising.manage') && (
                        <section className="rounded-2xl border bg-card p-5 shadow-sm">
                            <h2 className="flex items-center gap-2 font-semibold"><GraduationCap className="size-5 text-primary" />Advising requests</h2>
                            <div className="mt-4 divide-y">
                                {advising.map((row) => (
                                    <div key={row.id} className="py-3">
                                        <p className="text-sm font-medium">{String(row.topic)} <span className="text-muted-foreground">· {String(row.status)}</span></p>
                                        <form onSubmit={(event) => submit(event, () => advisingForm.patch(`/students/${studentId}/advising/${row.id}`, { preserveScroll: true }))} className="mt-2 grid gap-2 sm:grid-cols-2">
                                            <select className="h-9 rounded-md border bg-background px-2 text-sm" value={advisingForm.data.advisor_teacher_id} onChange={(event) => advisingForm.setData('advisor_teacher_id', event.target.value)}>
                                                {advisors.map((advisor) => <option key={advisor.id} value={advisor.id}>{advisor.name}</option>)}
                                            </select>
                                            <input type="datetime-local" className="h-9 rounded-md border bg-background px-2 text-sm" value={advisingForm.data.scheduled_at} onChange={(event) => advisingForm.setData('scheduled_at', event.target.value)} required />
                                            <input className="h-9 rounded-md border bg-background px-2 text-sm" placeholder="Notes" value={advisingForm.data.notes} onChange={(event) => advisingForm.setData('notes', event.target.value)} />
                                            <button className="rounded-md border px-3 text-sm">Schedule</button>
                                        </form>
                                    </div>
                                ))}
                                {advising.length === 0 && <p className="py-2 text-sm text-muted-foreground">No advising requests.</p>}
                            </div>
                        </section>
                    )}

                    {can('support.manage') && (
                        <section className="rounded-2xl border bg-card p-5 shadow-sm">
                            <h2 className="flex items-center gap-2 font-semibold"><LifeBuoy className="size-5 text-primary" />Support requests</h2>
                            <div className="mt-4 divide-y">
                                {support.map((row) => (
                                    <div key={row.id} className="py-3">
                                        <p className="text-sm font-medium">{String(row.subject)} <span className="text-muted-foreground">· {String(row.category)} · {String(row.status)}</span></p>
                                        <form onSubmit={(event) => submit(event, () => supportForm.patch(`/students/${studentId}/support/${row.id}`, { preserveScroll: true }))} className="mt-2 space-y-2">
                                            <input className={`${inputClass}`} placeholder="Response" value={supportForm.data.response} onChange={(event) => supportForm.setData('response', event.target.value)} />
                                            <button className="rounded-md border px-3 py-1.5 text-sm">Update request</button>
                                        </form>
                                    </div>
                                ))}
                                {support.length === 0 && <p className="py-2 text-sm text-muted-foreground">No support requests.</p>}
                            </div>
                        </section>
                    )}

                    {can('financial-aid.manage') && (
                        <section className="rounded-2xl border bg-card p-5 shadow-sm">
                            <h2 className="flex items-center gap-2 font-semibold"><GraduationCap className="size-5 text-primary" />Financial aid</h2>
                            <form onSubmit={(event) => submit(event, () => awardForm.post(`/students/${studentId}/awards`, { preserveScroll: true, onSuccess: () => awardForm.reset('title', 'amount', 'requirements', 'awarded_at', 'disbursed_at') }))} className="mt-4 space-y-3">
                                <div className="grid gap-3 sm:grid-cols-2">
                                    <label className="text-sm font-medium">Type<select className={`${inputClass} mt-1`} value={awardForm.data.award_type} onChange={(event) => awardForm.setData('award_type', event.target.value)}><option value="grant">Grant</option><option value="scholarship">Scholarship</option><option value="loan">Loan</option></select></label>
                                    <label className="text-sm font-medium">Status<select className={`${inputClass} mt-1`} value={awardForm.data.status} onChange={(event) => awardForm.setData('status', event.target.value)}><option value="pending">Pending</option><option value="approved">Approved</option><option value="declined">Declined</option><option value="disbursed">Disbursed</option></select></label>
                                </div>
                                <label className="block text-sm font-medium">Title<input className={`${inputClass} mt-1`} value={awardForm.data.title} onChange={(event) => awardForm.setData('title', event.target.value)} required /></label>
                                <label className="block text-sm font-medium">Amount<input type="number" step="0.01" min="0" className={`${inputClass} mt-1`} value={awardForm.data.amount} onChange={(event) => awardForm.setData('amount', event.target.value)} required /></label>
                                <button className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground" disabled={awardForm.processing}>Add award</button>
                            </form>
                            <div className="mt-4 divide-y">
                                {awards.map((row) => <p key={row.id} className="py-2 text-sm">{String(row.title)} · {String(row.status)} · {Number(row.amount_cents) / 100}</p>)}
                            </div>
                        </section>
                    )}

                    {can('payment-plans.manage') && (
                        <section className="rounded-2xl border bg-card p-5 shadow-sm">
                            <h2 className="flex items-center gap-2 font-semibold"><Wallet className="size-5 text-primary" />Payment plans</h2>
                            <form onSubmit={(event) => submit(event, () => planForm.post(`/students/${studentId}/payment-plans`, { preserveScroll: true, onSuccess: () => planForm.reset('title', 'total', 'installments_count', 'starts_at', 'next_due_at') }))} className="mt-4 space-y-3">
                                <label className="block text-sm font-medium">Title<input className={`${inputClass} mt-1`} value={planForm.data.title} onChange={(event) => planForm.setData('title', event.target.value)} required /></label>
                                <div className="grid gap-3 sm:grid-cols-2">
                                    <label className="text-sm font-medium">Total<input type="number" step="0.01" min="0.01" className={`${inputClass} mt-1`} value={planForm.data.total} onChange={(event) => planForm.setData('total', event.target.value)} required /></label>
                                    <label className="text-sm font-medium">Installments<input type="number" min="1" max="60" className={`${inputClass} mt-1`} value={planForm.data.installments_count} onChange={(event) => planForm.setData('installments_count', event.target.value)} required /></label>
                                </div>
                                <label className="block text-sm font-medium">Next due date<input type="date" className={`${inputClass} mt-1`} value={planForm.data.next_due_at} onChange={(event) => planForm.setData('next_due_at', event.target.value)} /></label>
                                <button className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground" disabled={planForm.processing}>Add plan</button>
                            </form>
                            <div className="mt-4 divide-y">
                                {plans.map((row) => <p key={row.id} className="py-2 text-sm">{String(row.title)} · {String(row.status)} · {Number(row.total_cents) / 100}</p>)}
                            </div>
                        </section>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}
