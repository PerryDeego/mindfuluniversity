import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, BookOpen, ClipboardCheck, GraduationCap, Printer } from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';

interface Course {
    section_id: number;
    course: string;
    term: string;
    credits: number;
    status: string;
    average: number | null;
    letter: string | null;
}

interface Props {
    school: string | null;
    student: { id: number; name: string; grade: string };
    is_staff_view: boolean;
    summary: {
        completed_courses: number;
        completed_credits: number;
        required_credits: number;
        remaining_credits: number;
        in_progress_courses: number;
        in_progress_credits: number;
        gpa: number | null;
    };
    courses: Course[];
}

export default function StudentProgress({ school, student, is_staff_view, summary, courses }: Props) {
    const percent = summary.required_credits > 0
        ? Math.min(100, summary.completed_credits / summary.required_credits * 100)
        : 0;
    const breadcrumbs: BreadcrumbItem[] = is_staff_view
        ? [
            { title: 'Students', href: '/students' },
            { title: student.name, href: `/students/${student.id}` },
            { title: 'Academic progress', href: `/students/${student.id}/progress` },
        ]
        : [
            { title: 'Student center', href: '/student-center' },
            { title: 'Academic progress', href: '/my-progress' },
        ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Academic progress" />
            <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 p-4 sm:p-8">
                <header className="print-hidden flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-gradient-to-r from-ink via-ink-raised to-crimson-soft p-6 text-white shadow-xl">
                    <div>
                        <p className="text-xs font-medium text-gold">{school ?? 'Your school'} · Grade {student.grade}</p>
                        <h1 className="mt-1 text-2xl font-semibold">Academic progress</h1>
                        <p className="mt-2 text-sm text-white/80">
                            {is_staff_view
                                ? `Academic record for ${student.name}. Financial information is not shown.`
                                : `Completed work, earned credits, and cumulative performance for ${student.name}.`}
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <Link href={is_staff_view ? `/students/${student.id}` : '/student-center'} className="inline-flex h-10 items-center gap-2 rounded-lg border border-white/20 bg-white/10 px-4 text-sm font-semibold text-white">
                            <ArrowLeft className="size-4" /> {is_staff_view ? 'Student profile' : 'Student center'}
                        </Link>
                        <button type="button" onClick={() => window.print()} className="inline-flex h-10 items-center gap-2 rounded-lg border border-white/20 bg-white/10 px-4 text-sm font-semibold text-white">
                            <Printer className="size-4" /> Print
                        </button>
                    </div>
                </header>

                <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <article className="rounded-2xl border bg-card p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <p className="text-sm text-muted-foreground">Courses completed</p><GraduationCap className="size-5 text-primary" />
                        </div>
                        <p className="mt-4 text-3xl font-semibold">{summary.completed_courses}</p>
                        <p className="mt-2 text-xs text-muted-foreground">{summary.in_progress_courses} currently enrolled</p>
                    </article>
                    <article className="rounded-2xl border bg-card p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <p className="text-sm text-muted-foreground">Credits earned</p><BookOpen className="size-5 text-primary" />
                        </div>
                        <p className="mt-4 text-3xl font-semibold">{summary.completed_credits.toFixed(2)} <span className="text-base font-normal text-muted-foreground">/ {summary.required_credits}</span></p>
                        <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary" style={{ width: `${percent}%` }} /></div>
                        <p className="mt-2 text-xs text-muted-foreground">{summary.remaining_credits.toFixed(2)} credits remaining</p>
                    </article>
                    <article className="rounded-2xl border bg-card p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <p className="text-sm text-muted-foreground">Cumulative GPA</p><ClipboardCheck className="size-5 text-primary" />
                        </div>
                        <p className="mt-4 text-3xl font-semibold">{summary.gpa === null ? '—' : summary.gpa.toFixed(2)}</p>
                        <p className="mt-2 text-xs text-muted-foreground">Weighted by completed course credits</p>
                    </article>
                    <article className="rounded-2xl border bg-card p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <p className="text-sm text-muted-foreground">In progress</p><BookOpen className="size-5 text-primary" />
                        </div>
                        <p className="mt-4 text-3xl font-semibold">{summary.in_progress_credits.toFixed(2)}</p>
                        <p className="mt-2 text-xs text-muted-foreground">Credits in active classes</p>
                    </article>
                </section>

                <section className="rounded-2xl border bg-card p-5 shadow-sm">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <h2 className="text-lg font-semibold">Course history</h2>
                        {! is_staff_view && <Link href="/transcript" className="text-sm font-medium text-primary hover:underline">View transcript →</Link>}
                    </div>
                    <div className="mt-4 overflow-x-auto">
                        <table className="w-full min-w-[620px] text-left text-sm">
                            <thead className="border-b bg-muted/40 text-xs uppercase tracking-wide text-muted-foreground">
                                <tr><th className="px-3 py-3">Course</th><th className="px-3 py-3">Term</th><th className="px-3 py-3 text-right">Credits</th><th className="px-3 py-3 text-right">Average</th><th className="px-3 py-3 text-right">Grade</th><th className="px-3 py-3 text-right">Status</th></tr>
                            </thead>
                            <tbody className="divide-y">
                                {courses.map((course) => (
                                    <tr key={course.section_id}>
                                        <td className="px-3 py-3 font-medium">{course.course}</td>
                                        <td className="px-3 py-3 text-muted-foreground">{course.term}</td>
                                        <td className="px-3 py-3 text-right">{course.credits.toFixed(2)}</td>
                                        <td className="px-3 py-3 text-right">{course.average === null ? '—' : `${course.average.toFixed(1)}%`}</td>
                                        <td className="px-3 py-3 text-right font-semibold">{course.letter ?? '—'}</td>
                                        <td className="px-3 py-3 text-right capitalize text-muted-foreground">{course.status}</td>
                                    </tr>
                                ))}
                                {courses.length === 0 && (
                                    <tr><td colSpan={6} className="px-3 py-12 text-center text-muted-foreground">No academic records are available yet.</td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </section>
            </main>
        </AppLayout>
    );
}
