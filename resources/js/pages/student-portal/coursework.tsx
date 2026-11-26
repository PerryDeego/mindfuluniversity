import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowDownToLine, ArrowLeft, BookOpen, ClipboardList } from 'lucide-react';
import { type FormEvent } from 'react';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';

interface Assignment {
    id: number;
    course: string;
    status: string;
    title: string;
    description: string | null;
    due_at: string | null;
    points_possible: number;
    weight_percent: number;
    submission_id: number | null;
    response: string | null;
    has_file: boolean;
    score: number | null;
    feedback: string | null;
    submitted_at: string | null;
    can_submit: boolean;
}

interface Props {
    student: { id: number; name: string; grade: string };
    is_staff_view: boolean;
    assignments: Assignment[];
}

function CourseworkCard({ assignment, isStaffView }: { assignment: Assignment; isStaffView: boolean }) {
    const form = useForm<{ response: string; file: File | null }>({
        response: assignment.response ?? '',
        file: null,
    });
    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        form.post(`/assignments/${assignment.id}/submissions`, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => form.setData('file', null),
        });
    };

    return (
        <article className="rounded-2xl border bg-card p-5 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                    <p className="text-xs font-medium text-primary">{assignment.course}</p>
                    <h3 className="mt-1 font-semibold">{assignment.title}</h3>
                    {assignment.description && <p className="mt-2 text-sm text-muted-foreground">{assignment.description}</p>}
                </div>
                <div className="text-right">
                    <span className="rounded-full bg-muted px-2.5 py-1 text-xs">
                        {assignment.score === null
                            ? `${assignment.points_possible} points`
                            : `${assignment.score} / ${assignment.points_possible}`}
                    </span>
                    <p className="mt-2 text-xs text-muted-foreground">{assignment.weight_percent}% of course grade</p>
                </div>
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

            {assignment.can_submit ? (
                <form onSubmit={submit} className="mt-4 space-y-3 border-t pt-4">
                    <label className="block text-sm font-medium">
                        Your response
                        <textarea
                            value={form.data.response}
                            onChange={(event) => form.setData('response', event.target.value)}
                            rows={3}
                            maxLength={10000}
                            className="mt-1 w-full rounded-md border bg-background p-2 text-sm"
                            placeholder="Write an answer or upload a file"
                        />
                    </label>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <input
                            type="file"
                            accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.txt,.jpg,.jpeg,.png"
                            onChange={(event) => form.setData('file', event.target.files?.[0] ?? null)}
                            className="max-w-full text-xs"
                        />
                        <button
                            type="submit"
                            disabled={form.processing || (!form.data.response.trim() && !form.data.file && !assignment.has_file)}
                            className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-50"
                        >
                            {form.processing ? 'Saving…' : assignment.submitted_at ? 'Update submission' : 'Submit coursework'}
                        </button>
                    </div>
                    {form.errors.response && <p className="text-sm text-destructive">{form.errors.response}</p>}
                    {form.errors.file && <p className="text-sm text-destructive">{form.errors.file}</p>}
                </form>
            ) : (
                <p className="mt-4 border-t pt-4 text-xs text-muted-foreground">
                    {isStaffView
                        ? 'This is a read-only view.'
                        : assignment.score === null
                            ? 'Submissions are closed for this completed class.'
                            : 'Graded submissions cannot be changed.'}
                </p>
            )}
            {assignment.has_file && assignment.submission_id && (
                <a href={`/submissions/${assignment.submission_id}/download`} className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline">
                    <ArrowDownToLine className="size-4" /> Download submitted file
                </a>
            )}
        </article>
    );
}

export default function StudentCoursework({ student, is_staff_view, assignments }: Props) {
    const pending = assignments.filter((assignment) => !assignment.submitted_at).length;
    const graded = assignments.filter((assignment) => assignment.score !== null).length;
    const breadcrumbs: BreadcrumbItem[] = is_staff_view
        ? [
            { title: 'Students', href: '/students' },
            { title: student.name, href: `/students/${student.id ?? ''}` },
            { title: 'Coursework', href: `/students/${student.id ?? ''}/coursework` },
        ]
        : [
            { title: 'Student center', href: '/student-center' },
            { title: 'Coursework', href: '/my-coursework' },
        ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Coursework" />
            <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 p-4 sm:p-8">
                <header className="flex flex-wrap items-end justify-between gap-4 rounded-3xl bg-gradient-to-r from-ink via-ink-raised to-crimson-soft p-6 text-white shadow-xl sm:px-8">
                    <div>
                        <p className="text-sm font-medium text-gold">{is_staff_view ? 'Student record' : 'Student services'} · {student.name}</p>
                        <h1 className="mt-1 text-2xl font-semibold">Coursework</h1>
                        <p className="mt-2 text-sm text-white/80">
                            {is_staff_view
                                ? 'Read-only view of submitted assignments and feedback.'
                                : 'Submit assignments and uploaded work for your enrolled classes.'}
                        </p>
                    </div>
                    <Link href={is_staff_view ? `/students/${student.id}` : '/student-center'} className="inline-flex h-10 items-center gap-2 rounded-lg border border-white/20 bg-white/10 px-4 text-sm font-semibold text-white">
                        <ArrowLeft className="size-4" /> {is_staff_view ? 'Student profile' : 'Student center'}
                    </Link>
                </header>

                <section className="grid gap-4 sm:grid-cols-3">
                    <article className="rounded-2xl border bg-card p-5 shadow-sm">
                        <div className="flex items-center justify-between"><p className="text-sm text-muted-foreground">Assignments</p><ClipboardList className="size-5 text-primary" /></div>
                        <p className="mt-4 text-3xl font-semibold">{assignments.length}</p>
                    </article>
                    <article className="rounded-2xl border bg-card p-5 shadow-sm">
                        <div className="flex items-center justify-between"><p className="text-sm text-muted-foreground">Awaiting submission</p><BookOpen className="size-5 text-primary" /></div>
                        <p className="mt-4 text-3xl font-semibold">{pending}</p>
                    </article>
                    <article className="rounded-2xl border bg-card p-5 shadow-sm">
                        <div className="flex items-center justify-between"><p className="text-sm text-muted-foreground">Graded</p><ClipboardList className="size-5 text-primary" /></div>
                        <p className="mt-4 text-3xl font-semibold">{graded}</p>
                    </article>
                </section>

                <section className="space-y-4">
                    {assignments.map((assignment) => (
                        <CourseworkCard key={assignment.id} assignment={assignment} isStaffView={is_staff_view} />
                    ))}
                    {assignments.length === 0 && (
                        <div className="rounded-2xl border bg-card p-10 text-center text-sm text-muted-foreground">
                            No assignments have been posted for your classes yet.
                        </div>
                    )}
                </section>
            </main>
        </AppLayout>
    );
}
