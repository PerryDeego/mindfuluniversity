import { Head, Link, router } from '@inertiajs/react';
import { ArrowLeft, CalendarDays, Clock3, ExternalLink, GraduationCap } from 'lucide-react';
import Swal from 'sweetalert2';
import 'sweetalert2/dist/sweetalert2.min.css';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';

interface Student {
    id: number;
    name: string;
}

interface Enrollment {
    id: number;
    section_id: number | null;
    status: 'enrolled' | 'waitlisted' | 'completed';
    course_name: string;
    credit_hours: number;
    teacher_name: string;
    term_name: string;
    delivery_mode: string;
    schedule_days: string[];
    start_time: string | null;
    end_time: string | null;
    meeting_url: string | null;
}

interface Props {
    student: Student | null;
    enrollments: Enrollment[];
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Course catalog', href: '/catalog' },
    { title: 'My classes', href: '/my-classes' },
];

export default function MyClasses({ student, enrollments }: Props) {
    const drop = async (enrollment: Enrollment) => {
        const result = await Swal.fire({
            title: 'Drop this class?',
            text: `${enrollment.course_name} · ${enrollment.term_name}`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Drop class',
            cancelButtonText: 'Keep class',
            reverseButtons: true,
            buttonsStyling: false,
            customClass: {
                popup: 'rounded-2xl border border-border bg-background text-foreground shadow-2xl',
                title: 'text-xl font-semibold text-foreground',
                htmlContainer: 'text-sm text-muted-foreground',
                actions: 'gap-2',
                confirmButton: 'rounded-md bg-destructive px-4 py-2 text-sm font-medium text-destructive-foreground transition hover:bg-destructive/90',
                cancelButton: 'rounded-md border bg-background px-4 py-2 text-sm font-medium transition hover:bg-muted',
            },
        });

        if (!result.isConfirmed) return;

        router.delete(`/my-classes/${enrollment.id}`, {
            preserveScroll: true,
            onSuccess: () => {
                void Swal.fire({
                    toast: true,
                    position: 'top-end',
                    icon: 'success',
                    title: 'Class dropped',
                    showConfirmButton: false,
                    timer: 2400,
                });
            },
            onError: (errors) => {
                void Swal.fire({
                    title: 'Unable to drop class',
                    text: Object.values(errors).join(' ') || 'Please try again.',
                    icon: 'error',
                    confirmButtonText: 'Understood',
                    buttonsStyling: false,
                    customClass: {
                        popup: 'rounded-2xl border border-border bg-background text-foreground shadow-2xl',
                        confirmButton: 'rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground',
                    },
                });
            },
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="My classes" />
            <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 p-4 sm:p-6">
                <header className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                        <p className="text-sm font-medium text-primary">Student portal</p>
                        <h1 className="text-2xl font-semibold tracking-tight">My classes</h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            {student ? `Your active schedule, ${student.name}.` : 'Your current and waitlisted classes.'}
                        </p>
                    </div>
                    <Link
                        href="/catalog"
                        className="inline-flex h-9 items-center gap-2 rounded-md border bg-background px-3 text-sm font-medium transition hover:bg-muted"
                    >
                        <ArrowLeft className="size-4" />
                        Browse catalog
                    </Link>
                </header>

                {!student && (
                    <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-4 text-sm">
                        Your account is not linked to a student profile. Ask your administrator to link it.
                    </div>
                )}

                {enrollments.length === 0 ? (
                    <div className="rounded-xl border border-dashed bg-card p-12 text-center">
                        <GraduationCap className="mx-auto size-8 text-muted-foreground" />
                        <h2 className="mt-3 font-semibold">No classes yet</h2>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Explore the catalog to find an offering for an open term.
                        </p>
                        <Link href="/catalog" className="mt-4 inline-flex text-sm font-medium text-primary hover:underline">
                            Explore classes
                        </Link>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {enrollments.map((enrollment) => (
                            <article key={enrollment.id} className="flex flex-col gap-4 rounded-xl border bg-card p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
                                <div className="min-w-0">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <h2 className="font-semibold">{enrollment.course_name}</h2>
                                        <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                                            enrollment.status === 'enrolled'
                                                ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                                                : enrollment.status === 'waitlisted'
                                                  ? 'bg-amber-500/10 text-amber-700 dark:text-amber-300'
                                                  : 'bg-muted text-muted-foreground'
                                        }`}>
                                            {enrollment.status === 'waitlisted' ? 'Waitlisted' : enrollment.status}
                                        </span>
                                    </div>
                                    <p className="mt-1 text-sm text-muted-foreground">
                                        {enrollment.teacher_name} · {enrollment.term_name}
                                    </p>
                                    <p className="mt-1 text-xs text-muted-foreground">{enrollment.credit_hours} credit hours</p>
                                    <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted-foreground">
                                        <span className="inline-flex items-center gap-1.5">
                                            <CalendarDays className="size-3.5" />
                                            {enrollment.delivery_mode === 'on_demand'
                                                ? 'Self-paced'
                                                : enrollment.schedule_days.map((day) => day.toUpperCase()).join(', ')}
                                        </span>
                                        {enrollment.start_time && enrollment.end_time && (
                                            <span className="inline-flex items-center gap-1.5">
                                                <Clock3 className="size-3.5" />
                                                {enrollment.start_time.slice(0, 5)} – {enrollment.end_time.slice(0, 5)}
                                            </span>
                                        )}
                                        <span className="capitalize">{enrollment.delivery_mode.replace('_', ' ')}</span>
                                    </div>
                                </div>
                                <div className="flex shrink-0 items-center gap-2">
                                    {enrollment.status === 'enrolled' &&
                                        enrollment.delivery_mode === 'on_demand' &&
                                        enrollment.section_id && (
                                            <Link
                                                href={`/my-classes/${enrollment.section_id}/learn`}
                                                className="inline-flex h-9 items-center gap-2 rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground transition hover:bg-primary/90"
                                            >
                                                Continue learning
                                            </Link>
                                        )}
                                    {enrollment.status === 'enrolled' && enrollment.meeting_url && (
                                        <a
                                            href={enrollment.meeting_url}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="inline-flex h-9 items-center gap-2 rounded-md border px-3 text-sm font-medium transition hover:bg-muted"
                                        >
                                            Join class
                                            <ExternalLink className="size-3.5" />
                                        </a>
                                    )}
                                    {enrollment.status !== 'completed' && (
                                        <button
                                            type="button"
                                            onClick={() => void drop(enrollment)}
                                            className="h-9 rounded-md border border-destructive/30 px-3 text-sm font-medium text-destructive transition hover:bg-destructive/10"
                                        >
                                            Drop
                                        </button>
                                    )}
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
