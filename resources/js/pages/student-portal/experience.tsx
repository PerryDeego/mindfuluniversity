import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowDownToLine, BookOpen, CalendarDays, ClipboardCheck, GraduationCap, Wallet } from 'lucide-react';
import { type FormEvent } from 'react';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';

interface Assignment {
    id: number;
    section_id: number;
    course: string;
    title: string;
    description: string | null;
    due_at: string | null;
    points_possible: number;
    score: number | null;
    feedback: string | null;
    submitted_at: string | null;
    has_file: boolean;
    submission_id: number | null;
    response: string | null;
}

interface Props {
    student: { name: string; grade: string };
    audit: {
        completed_credits: number;
        required_credits: number;
        remaining_credits: number;
        gpa: number | null;
    };
    grades: Array<{
        section_id: number;
        course: string;
        term: string;
        credits: number;
        average: number | null;
        letter: string | null;
        status: string;
    }>;
    assignments: Assignment[];
    schedule: Array<{
        course: string;
        teacher: string;
        term: string;
        days: string[];
        start_time: string | null;
        end_time: string | null;
        room: string | null;
        exam_dates: string[];
    }>;
    resources: Array<{ id: number; title: string; type: string; url: string | null }>;
    campusPosts: Array<{
        id: number;
        type: 'announcement' | 'event';
        title: string;
        body: string;
        starts_at: string | null;
        ends_at: string | null;
    }>;
    invoices: Array<{
        number: string;
        description: string;
        amount_cents: number;
        paid_cents: number;
        due_at: string | null;
    }>;
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Student center', href: '/student-center' },
];
const weekdays = [
    ['mon', 'Monday'],
    ['tue', 'Tuesday'],
    ['wed', 'Wednesday'],
    ['thu', 'Thursday'],
    ['fri', 'Friday'],
    ['sat', 'Saturday'],
    ['sun', 'Sunday'],
];

const money = (cents: number) => new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency: 'USD',
}).format(cents / 100);

function AssignmentCard({ assignment }: { assignment: Assignment }) {
    const form = useForm<{ response: string; file: File | null }>({
        response: assignment.response ?? '',
        file: null,
    });

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        form.post(`/assignments/${assignment.id}/submissions`, {
            forceFormData: true,
            preserveScroll: true,
        });
    };

    return (
        <article className="rounded-xl border bg-card p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                    <p className="text-xs font-medium text-primary">{assignment.course}</p>
                    <h3 className="mt-1 font-semibold">{assignment.title}</h3>
                    {assignment.description && <p className="mt-2 text-sm text-muted-foreground">{assignment.description}</p>}
                </div>
                <span className="rounded-full bg-muted px-2.5 py-1 text-xs">
                    {assignment.score === null ? `${assignment.points_possible} points` : `${assignment.score} / ${assignment.points_possible}`}
                </span>
            </div>
            <p className="mt-3 text-xs text-muted-foreground">
                Due {assignment.due_at ? new Date(assignment.due_at).toLocaleString() : 'date not set'}
                {assignment.submitted_at ? ` · Submitted ${new Date(assignment.submitted_at).toLocaleString()}` : ''}
            </p>
            {assignment.feedback && (
                <div className="mt-3 rounded-lg bg-gold/5 p-3 text-sm">
                    <p className="font-medium">Teacher feedback</p>
                    <p className="mt-1 text-muted-foreground">{assignment.feedback}</p>
                </div>
            )}
            <form onSubmit={submit} className="mt-4 space-y-3 border-t pt-4">
                <label className="block text-sm font-medium">
                    {assignment.score === null ? 'Your response' : 'Submitted response'}
                    <textarea
                        value={form.data.response}
                        onChange={(event) => form.setData('response', event.target.value)}
                        rows={3}
                        maxLength={10000}
                        disabled={assignment.score !== null}
                        className="mt-1 w-full rounded-md border bg-background p-2 text-sm disabled:opacity-70"
                        placeholder="Write an answer or upload a file"
                    />
                </label>
                <div className="flex flex-wrap items-center justify-between gap-3">
                    {assignment.score === null ? (
                        <input
                            type="file"
                            accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.txt,.jpg,.jpeg,.png"
                            onChange={(event) => form.setData('file', event.target.files?.[0] ?? null)}
                            className="max-w-full text-xs"
                        />
                    ) : <span className="text-xs text-muted-foreground">Graded submissions cannot be changed.</span>}
                    {assignment.score === null && (
                        <button
                            type="submit"
                            disabled={form.processing || (!form.data.response.trim() && !form.data.file && !assignment.has_file)}
                            className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-50"
                        >
                            {form.processing ? 'Saving…' : assignment.submitted_at ? 'Update submission' : 'Submit assignment'}
                        </button>
                    )}
                </div>
                {form.errors.response && <p className="text-sm text-destructive">{form.errors.response}</p>}
                {form.errors.file && <p className="text-sm text-destructive">{form.errors.file}</p>}
            </form>
            {assignment.has_file && assignment.submission_id && (
                <a href={`/submissions/${assignment.submission_id}/download`} className="mt-2 inline-block text-xs font-medium text-primary hover:underline">
                    Download submitted file
                </a>
            )}
        </article>
    );
}

export default function StudentExperience({
    student, audit, grades, assignments, schedule, resources, campusPosts, invoices,
}: Props) {
    const outstanding = invoices.reduce((sum, invoice) => sum + Math.max(0, invoice.amount_cents - invoice.paid_cents), 0);
    const creditPercent = audit.required_credits > 0
        ? Math.min(100, audit.completed_credits / audit.required_credits * 100)
        : 0;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Student center" />
            <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 p-4 sm:p-6 lg:p-8">
                <header className="flex flex-wrap items-end justify-between gap-4 rounded-3xl bg-gradient-to-r from-ink via-ink-raised to-crimson-soft p-6 text-white shadow-xl sm:px-8">
                    <div>
                        <p className="text-sm font-medium text-gold">Student services · Grade {student.grade}</p>
                        <h1 className="mt-1 text-2xl font-semibold tracking-tight">Welcome, {student.name}</h1>
                        <p className="mt-2 text-sm text-white/80">Your academics, schedule, learning materials, and campus updates in one place.</p>
                    </div>
                    <div className="flex gap-2 print-hidden">
                        <Link href="/catalog" className="inline-flex h-10 items-center rounded-lg bg-gold px-4 text-sm font-semibold text-ink">
                            Choose courses
                        </Link>
                        <Link href="/transcript" className="inline-flex h-10 items-center gap-2 rounded-lg border border-white/20 bg-white/10 px-4 text-sm font-semibold text-white">Academic transcript</Link>
                    </div>
                </header>

                <section className="grid gap-4 sm:grid-cols-3">
                    <article className="rounded-2xl border bg-card p-5">
                        <div className="flex items-center justify-between"><h2 className="font-medium">Graduation audit</h2><GraduationCap className="size-5 text-primary" /></div>
                        <p className="mt-4 text-3xl font-semibold">{audit.completed_credits} <span className="text-base font-normal text-muted-foreground">/ {audit.required_credits} credits</span></p>
                        <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary" style={{ width: `${creditPercent}%` }} /></div>
                        <p className="mt-2 text-xs text-muted-foreground">{audit.remaining_credits} credits remaining · requirement set by your school</p>
                    </article>
                    <article className="rounded-2xl border bg-card p-5">
                        <div className="flex items-center justify-between"><h2 className="font-medium">Cumulative GPA</h2><ClipboardCheck className="size-5 text-primary" /></div>
                        <p className="mt-4 text-3xl font-semibold">{audit.gpa === null ? '—' : audit.gpa.toFixed(2)}</p>
                        <p className="mt-2 text-xs text-muted-foreground">Credit-weighted from graded coursework</p>
                    </article>
                    <article className="rounded-2xl border bg-card p-5">
                        <div className="flex items-center justify-between"><h2 className="font-medium">Outstanding balance</h2><Wallet className="size-5 text-primary" /></div>
                        <p className="mt-4 text-3xl font-semibold">{money(outstanding)}</p>
                        <p className="mt-2 text-xs text-muted-foreground">Current balance across your student invoices</p>
                    </article>
                </section>

                <section className="grid gap-5 xl:grid-cols-2">
                    <div className="rounded-2xl border bg-card p-5 shadow-sm">
                        <div className="flex items-center gap-2"><CalendarDays className="size-5 text-primary" /><h2 className="text-lg font-semibold">Weekly timetable &amp; exams</h2></div>
                        {schedule.length ? <>
                            <div className="mt-4 overflow-x-auto">
                                <div className="grid min-w-[840px] grid-cols-7 gap-2">
                                {weekdays.map(([day, label]) => {
                                    const classes = schedule.filter((item) => item.days.includes(day));
                                    return <div key={day} className="min-h-40 rounded-lg border bg-muted/20 p-2">
                                        <h3 className="border-b pb-2 text-xs font-semibold">{label}</h3>
                                        <div className="mt-2 space-y-2">
                                            {classes.map((item, index) => <article key={`${item.course}-${index}`} className="rounded-md border bg-card p-2">
                                                <p className="text-xs font-semibold">{item.course}</p>
                                                <p className="mt-1 text-[11px] text-muted-foreground">{item.start_time?.slice(0, 5)}{item.end_time ? `–${item.end_time.slice(0, 5)}` : ''}</p>
                                                {item.room && <p className="text-[11px] text-muted-foreground">Room {item.room}</p>}
                                                {item.teacher && <p className="text-[11px] text-muted-foreground">{item.teacher}</p>}
                                            </article>)}
                                            {classes.length === 0 && <p className="pt-1 text-[11px] text-muted-foreground">No class</p>}
                                        </div>
                                    </div>;
                                })}
                                </div>
                            </div>
                            <div className="mt-4 space-y-2 border-t pt-4">
                                {schedule.filter((item) => item.exam_dates.length > 0).map((item, index) => <p key={`${item.course}-exam-${index}`} className="text-sm"><span className="font-medium">{item.course} exam:</span> <span className="text-muted-foreground">{item.exam_dates.join(', ')}</span></p>)}
                                {schedule.every((item) => item.exam_dates.length === 0) && <p className="text-xs text-muted-foreground">No exam dates have been scheduled.</p>}
                            </div>
                        </> : <p className="mt-4 text-sm text-muted-foreground">Enroll in a class to see your timetable.</p>}
                    </div>

                    <div className="rounded-2xl border bg-card p-5 shadow-sm">
                        <div className="flex items-center gap-2"><BookOpen className="size-5 text-primary" /><h2 className="text-lg font-semibold">Course resources</h2></div>
                        {resources.length ? <ul className="mt-4 divide-y">
                            {resources.map((resource) => <li key={resource.id} className="flex items-center justify-between gap-3 py-3">
                                <div><p className="font-medium">{resource.title}</p><p className="text-xs capitalize text-muted-foreground">{resource.type}</p></div>
                                {resource.url ? <a href={resource.url} target="_blank" rel="noreferrer" className="text-sm font-medium text-primary hover:underline">Open</a> : <a href={`/course-resources/${resource.id}/download`} className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"><ArrowDownToLine className="size-4" />Download</a>}
                            </li>)}
                        </ul> : <p className="mt-4 text-sm text-muted-foreground">Class syllabi, slides, and study guides will appear here.</p>}
                    </div>
                </section>

                <section className="grid gap-5 xl:grid-cols-[1.2fr_0.8fr]">
                    <div className="rounded-2xl border bg-card p-5 shadow-sm">
                        <h2 className="text-lg font-semibold">Assignments &amp; feedback</h2>
                        <div className="mt-4 space-y-3">
                            {assignments.length ? assignments.map((assignment) => <AssignmentCard key={assignment.id} assignment={assignment} />) : <p className="py-8 text-center text-sm text-muted-foreground">No assignments have been posted for your classes.</p>}
                        </div>
                    </div>
                    <div className="space-y-5">
                        <section className="rounded-2xl border bg-card p-5 shadow-sm">
                            <h2 className="text-lg font-semibold">Grades &amp; transcript</h2>
                            <div className="mt-3 divide-y">
                                {grades.map((grade) => <article key={grade.section_id} className="flex items-center justify-between gap-3 py-3">
                                    <div><h3 className="font-medium">{grade.course}</h3><p className="text-xs text-muted-foreground">{grade.term} · {grade.credits} credits · {grade.status}</p></div>
                                    <div className="text-right"><p className="font-semibold">{grade.average === null ? '—' : `${grade.average.toFixed(1)}%`}</p><p className="text-xs text-muted-foreground">{grade.letter ?? 'In progress'}</p></div>
                                </article>)}
                                {grades.length === 0 && <p className="py-6 text-sm text-muted-foreground">Grades will appear as your teacher scores work.</p>}
                            </div>
                            <p className="mt-3 text-xs text-muted-foreground">View the separate print-ready transcript for a clean academic record.</p>
                        </section>
                        <section className="rounded-2xl border bg-card p-5 shadow-sm">
                            <h2 className="text-lg font-semibold">Campus announcements &amp; events</h2>
                            <div className="mt-3 space-y-3">
                                {campusPosts.map((post) => <article key={post.id} className="rounded-lg bg-muted/50 p-3">
                                    <p className="text-xs font-medium capitalize text-primary">{post.type}{post.starts_at ? ` · ${new Date(post.starts_at).toLocaleDateString()}` : ''}</p>
                                    <h3 className="mt-1 font-medium">{post.title}</h3><p className="mt-1 text-sm text-muted-foreground">{post.body}</p>
                                </article>)}
                                {campusPosts.length === 0 && <p className="text-sm text-muted-foreground">School announcements and events will appear here.</p>}
                            </div>
                        </section>
                    </div>
                </section>

                <section className="rounded-2xl border bg-card p-5 shadow-sm">
                    <h2 className="text-lg font-semibold">Tuition &amp; fees</h2>
                    <div className="mt-3 divide-y">
                        {invoices.map((invoice) => <article key={invoice.number} className="flex flex-wrap justify-between gap-2 py-3">
                            <div><p className="font-medium">{invoice.description}</p><p className="text-xs text-muted-foreground">{invoice.number}{invoice.due_at ? ` · Due ${invoice.due_at}` : ''}</p></div>
                            <p className="text-sm font-medium">{money(invoice.amount_cents - invoice.paid_cents)} due <span className="text-muted-foreground">of {money(invoice.amount_cents)}</span></p>
                        </article>)}
                        {invoices.length === 0 && <p className="py-4 text-sm text-muted-foreground">No invoices are currently available.</p>}
                    </div>
                </section>
            </main>
        </AppLayout>
    );
}
