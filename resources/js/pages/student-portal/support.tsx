import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, LifeBuoy, UserRoundCheck } from 'lucide-react';
import { type FormEvent } from 'react';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';

interface SupportRequest {
    id: number;
    category: string;
    subject: string;
    details: string;
    status: string;
    response: string | null;
    created_at: string;
}

interface AdvisingRequest {
    id: number;
    topic: string;
    message: string;
    preferred_at: string | null;
    scheduled_at: string | null;
    status: string;
    notes: string | null;
    advisor: string;
    advisor_subject: string | null;
}

interface Advisor {
    id: number;
    name: string;
    subject: string;
}

interface Props {
    student: { name: string; grade: string };
    supportRequests: SupportRequest[];
    advisingRequests: AdvisingRequest[];
    advisors: Advisor[];
    serviceCategories: string[];
    can: { request_support: boolean; request_advising: boolean };
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Student center', href: '/student-center' },
    { title: 'Advising & support', href: '/my-support' },
];

const inputClass = 'h-10 w-full rounded-md border bg-background px-3 text-sm';

export default function StudentSupport({ student, supportRequests, advisingRequests, advisors, serviceCategories, can }: Props) {
    const support = useForm({
        category: serviceCategories[0] ?? 'Other',
        subject: '',
        details: '',
    });
    const advising = useForm({
        advisor_teacher_id: advisors[0] ? String(advisors[0].id) : '',
        topic: '',
        message: '',
        preferred_at: '',
    });

    const submitSupport = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        support.post('/my-support', {
            preserveScroll: true,
            onSuccess: () => support.reset('subject', 'details'),
        });
    };

    const submitAdvising = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        advising.post('/my-support/advising', {
            preserveScroll: true,
            onSuccess: () => advising.reset('topic', 'message', 'preferred_at'),
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Advising & support" />
            <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 p-4 sm:p-6">
                <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <p className="text-sm font-medium text-primary">{student.name} · Grade {student.grade}</p>
                        <h1 className="text-2xl font-semibold tracking-tight">Advising & campus support</h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Book advising time and reach housing, meal plan, IT, library, and career services.
                        </p>
                    </div>
                    <Link href="/student-center" className="inline-flex h-9 items-center gap-2 rounded-md border bg-background px-3 text-sm font-medium transition hover:bg-muted">
                        <ArrowLeft className="size-4" />
                        Student center
                    </Link>
                </header>

                <div className="grid gap-6 lg:grid-cols-2">
                    <section className="rounded-2xl border bg-card p-5 shadow-sm">
                        <h2 className="flex items-center gap-2 font-semibold"><UserRoundCheck className="size-5 text-primary" />Academic advising</h2>
                        {can.request_advising && (
                            <form onSubmit={submitAdvising} className="mt-4 space-y-3">
                                <label className="block text-sm font-medium">Advisor
                                    <select className={`${inputClass} mt-1`} value={advising.data.advisor_teacher_id} onChange={(event) => advising.setData('advisor_teacher_id', event.target.value)}>
                                        <option value="">No preference</option>
                                        {advisors.map((advisor) => <option key={advisor.id} value={advisor.id}>{advisor.name} · {advisor.subject}</option>)}
                                    </select>
                                </label>
                                <label className="block text-sm font-medium">Topic<input className={`${inputClass} mt-1`} value={advising.data.topic} onChange={(event) => advising.setData('topic', event.target.value)} maxLength={160} required /></label>
                                <label className="block text-sm font-medium">Message<textarea className="mt-1 w-full rounded-md border bg-background p-2 text-sm" rows={3} value={advising.data.message} onChange={(event) => advising.setData('message', event.target.value)} required /></label>
                                <label className="block text-sm font-medium">Preferred date<input type="date" className={`${inputClass} mt-1`} value={advising.data.preferred_at} onChange={(event) => advising.setData('preferred_at', event.target.value)} /></label>
                                {Object.values(advising.errors).map((error) => <p key={error} className="text-sm text-destructive">{error}</p>)}
                                <button type="submit" disabled={advising.processing} className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">Request appointment</button>
                            </form>
                        )}
                        <div className="mt-5 divide-y">
                            {advisingRequests.map((request) => (
                                <article key={request.id} className="py-3">
                                    <div className="flex items-center justify-between gap-2">
                                        <p className="font-medium">{request.topic}</p>
                                        <span className="text-xs capitalize text-muted-foreground">{request.status}</span>
                                    </div>
                                    <p className="text-xs text-muted-foreground">{request.advisor || 'Advisor to be assigned'}{request.scheduled_at ? ` · ${request.scheduled_at}` : ''}</p>
                                    {request.notes && <p className="mt-1 text-sm">{request.notes}</p>}
                                </article>
                            ))}
                            {advisingRequests.length === 0 && <p className="py-4 text-sm text-muted-foreground">No advising appointments yet.</p>}
                        </div>
                    </section>

                    <section className="rounded-2xl border bg-card p-5 shadow-sm">
                        <h2 className="flex items-center gap-2 font-semibold"><LifeBuoy className="size-5 text-primary" />Campus services</h2>
                        {can.request_support && (
                            <form onSubmit={submitSupport} className="mt-4 space-y-3">
                                <label className="block text-sm font-medium">Service
                                    <select className={`${inputClass} mt-1`} value={support.data.category} onChange={(event) => support.setData('category', event.target.value)}>
                                        {serviceCategories.map((category) => <option key={category} value={category}>{category}</option>)}
                                    </select>
                                </label>
                                <label className="block text-sm font-medium">Subject<input className={`${inputClass} mt-1`} value={support.data.subject} onChange={(event) => support.setData('subject', event.target.value)} maxLength={160} required /></label>
                                <label className="block text-sm font-medium">Details<textarea className="mt-1 w-full rounded-md border bg-background p-2 text-sm" rows={3} value={support.data.details} onChange={(event) => support.setData('details', event.target.value)} required /></label>
                                {Object.values(support.errors).map((error) => <p key={error} className="text-sm text-destructive">{error}</p>)}
                                <button type="submit" disabled={support.processing} className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">Submit request</button>
                            </form>
                        )}
                        <div className="mt-5 divide-y">
                            {supportRequests.map((request) => (
                                <article key={request.id} className="py-3">
                                    <div className="flex items-center justify-between gap-2">
                                        <p className="font-medium">{request.subject}</p>
                                        <span className="text-xs capitalize text-muted-foreground">{request.status}</span>
                                    </div>
                                    <p className="text-xs text-muted-foreground">{request.category} · {request.created_at}</p>
                                    {request.response && <p className="mt-1 text-sm">{request.response}</p>}
                                </article>
                            ))}
                            {supportRequests.length === 0 && <p className="py-4 text-sm text-muted-foreground">No support requests yet.</p>}
                        </div>
                    </section>
                </div>
            </div>
        </AppLayout>
    );
}
