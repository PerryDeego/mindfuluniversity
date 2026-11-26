import { Head, router } from '@inertiajs/react';
import { ArrowDownToLine, BarChart3, BookOpen, CheckCircle2, GraduationCap, Users } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import AppLayout from '@/layouts/app-layout';
import PrintButton from '@/components/print-button';
import type { BreadcrumbItem } from '@/types';

interface Term {
    id: number;
    name: string;
}

interface Stats {
    students: number;
    courses: number;
    sections: number;
    enrolled: number;
    waitlisted: number;
    completed: number;
    dropped: number;
    capacityUtilization: number | null;
}

interface DeliveryMode {
    mode: string;
    sections: number;
    enrolled: number;
}

interface CoursePerformance {
    id: number;
    name: string;
    enrolled: number;
    waitlisted: number;
    completed: number;
}

interface Props {
    terms: Term[];
    filters: { term_id: number | null };
    stats: Stats;
    deliveryModes: DeliveryMode[];
    coursePerformance: CoursePerformance[];
}

const deliveryLabels: Record<string, string> = {
    in_person: 'On campus',
    online_live: 'Live online',
    on_demand: 'On demand',
    hybrid: 'Hybrid',
};

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Reports & Analytics', href: '/reports' },
];

export default function ReportsIndex({ terms, filters, stats, deliveryModes, coursePerformance }: Props) {
    const [termId, setTermId] = useState(filters.term_id?.toString() ?? '');
    const maxEnrolled = Math.max(...coursePerformance.map((course) => course.enrolled), 1);
    const statusTotal = stats.enrolled + stats.waitlisted + stats.completed + stats.dropped;
    const exportUrl = `/reports/export${termId ? `?term_id=${encodeURIComponent(termId)}` : ''}`;

    const applyFilter = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        router.get('/reports', termId ? { term_id: termId } : {}, {
            preserveScroll: true,
            preserveState: true,
        });
    };

    const statusSegments = [
        { label: 'Enrolled', value: stats.enrolled, color: 'bg-primary' },
        { label: 'Waitlisted', value: stats.waitlisted, color: 'bg-gold' },
        { label: 'Completed', value: stats.completed, color: 'bg-crimson' },
        { label: 'Dropped', value: stats.dropped, color: 'bg-muted-foreground' },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Reports & Analytics" />
            <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 p-4 sm:p-6 lg:p-8">
                <header className="flex flex-col justify-between gap-5 rounded-3xl bg-gradient-to-r from-ink via-ink-raised to-crimson-soft p-6 text-white shadow-xl sm:flex-row sm:items-end sm:px-8 sm:py-7">
                    <div className="max-w-2xl">
                        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium text-gold">
                            <BarChart3 className="size-3.5" />
                            School insights
                        </div>
                        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Reports &amp; Analytics</h1>
                        <p className="mt-2 text-sm leading-6 text-white/80">
                            Understand enrollment, waitlist demand, teaching formats, and course participation across your school.
                        </p>
                    </div>
                    <div className="flex shrink-0 gap-2">
                        <a href={exportUrl} className="print-hidden inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-gold px-4 text-sm font-semibold text-ink transition hover:bg-gold-soft">
                            <ArrowDownToLine className="size-4" />
                            Export enrollments
                        </a>
                        <PrintButton className="inline-flex h-10 items-center gap-2 rounded-lg border border-white/20 bg-white/10 px-4 text-sm font-semibold text-white hover:bg-white/15" />
                    </div>
                </header>

                <section className="print-hidden flex flex-col gap-3 rounded-2xl border bg-card p-4 shadow-sm sm:flex-row sm:items-end sm:justify-between sm:px-5">
                    <div>
                        <h2 className="font-semibold">Report filters</h2>
                        <p className="mt-1 text-sm text-muted-foreground">Filter enrollment analytics by academic term.</p>
                    </div>
                    <form onSubmit={applyFilter} className="flex flex-col gap-2 sm:flex-row">
                        <label className="sr-only" htmlFor="report-term">Academic term</label>
                        <select id="report-term" value={termId} onChange={(event) => setTermId(event.target.value)} className="h-10 min-w-56 rounded-md border bg-background px-3 text-sm">
                            <option value="">All academic terms</option>
                            {terms.map((term) => <option key={term.id} value={term.id}>{term.name}</option>)}
                        </select>
                        <button type="submit" className="h-10 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90">Apply filter</button>
                    </form>
                </section>

                <section aria-label="School overview" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                    {[
                        { label: 'Student profiles', value: stats.students, detail: 'In your school', icon: Users },
                        { label: 'Courses', value: stats.courses, detail: 'In the course library', icon: BookOpen },
                        { label: 'Course sections', value: stats.sections, detail: filters.term_id ? 'For selected term' : 'Across all terms', icon: GraduationCap },
                        { label: 'Enrolled learners', value: stats.enrolled, detail: 'Active registrations', icon: CheckCircle2 },
                    ].map((stat) => {
                        const Icon = stat.icon;
                        return (
                            <article key={stat.label} className="rounded-2xl border bg-card p-5 shadow-sm">
                                <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary"><Icon className="size-5" /></span>
                                <p className="mt-5 text-3xl font-semibold tracking-tight">{stat.value}</p>
                                <h2 className="mt-1 text-sm font-medium">{stat.label}</h2>
                                <p className="mt-1 text-xs text-muted-foreground">{stat.detail}</p>
                            </article>
                        );
                    })}
                </section>

                <div className="grid gap-5 xl:grid-cols-[minmax(0,1.35fr)_minmax(320px,0.8fr)]">
                    <section className="overflow-hidden rounded-2xl border bg-card shadow-sm">
                        <div className="flex items-start justify-between gap-3 border-b p-5 sm:px-6">
                            <div>
                                <p className="text-xs font-semibold tracking-widest text-primary uppercase">Participation</p>
                                <h2 className="mt-1 text-lg font-semibold">Course enrollment</h2>
                            </div>
                            <span className="rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground">Top 8 by active enrollment</span>
                        </div>
                        {coursePerformance.length > 0 ? (
                            <div className="divide-y">
                                {coursePerformance.map((course) => (
                                    <article key={course.id} className="px-5 py-4 sm:px-6">
                                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                                            <h3 className="font-medium">{course.name}</h3>
                                            <span className="text-sm font-semibold">{course.enrolled} <span className="font-normal text-muted-foreground">enrolled</span></span>
                                        </div>
                                        <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted">
                                            <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${Math.max(course.enrolled / maxEnrolled * 100, course.enrolled ? 4 : 0)}%` }} />
                                        </div>
                                        <div className="mt-2 flex gap-4 text-xs text-muted-foreground">
                                            <span>{course.waitlisted} waitlisted</span>
                                            <span>{course.completed} completed</span>
                                        </div>
                                    </article>
                                ))}
                            </div>
                        ) : (
                            <div className="px-6 py-12 text-center">
                                <BookOpen className="mx-auto size-8 text-muted-foreground" />
                                <h3 className="mt-3 font-medium">No enrollment activity yet</h3>
                                <p className="mt-1 text-sm text-muted-foreground">Course participation will appear here as students register.</p>
                            </div>
                        )}
                    </section>

                    <div className="space-y-5">
                        <section className="rounded-2xl border bg-card p-5 shadow-sm sm:p-6">
                            <p className="text-xs font-semibold tracking-widest text-primary uppercase">Registration status</p>
                            <h2 className="mt-1 text-lg font-semibold">Enrollment snapshot</h2>
                            <div className="mt-5 flex h-3 overflow-hidden rounded-full bg-muted" role="img" aria-label={`Enrollment distribution across ${statusTotal} registrations`}>
                                {statusSegments.map((segment) => (
                                    <div key={segment.label} className={segment.color} style={{ width: statusTotal ? `${segment.value / statusTotal * 100}%` : '0%' }} />
                                ))}
                            </div>
                            <div className="mt-4 grid grid-cols-2 gap-3">
                                {statusSegments.map((segment) => (
                                    <div key={segment.label} className="flex items-center gap-2">
                                        <span className={`size-2.5 rounded-full ${segment.color}`} />
                                        <span className="text-xs text-muted-foreground">{segment.label}</span>
                                        <span className="ml-auto text-sm font-semibold">{segment.value}</span>
                                    </div>
                                ))}
                            </div>
                        </section>

                        <section className="rounded-2xl border bg-card p-5 shadow-sm sm:p-6">
                            <div className="flex items-start justify-between gap-3">
                                <div>
                                    <p className="text-xs font-semibold tracking-widest text-primary uppercase">Seat planning</p>
                                    <h2 className="mt-1 text-lg font-semibold">Capacity utilization</h2>
                                </div>
                                <span className="text-2xl font-semibold tracking-tight">{stats.capacityUtilization === null ? '—' : `${stats.capacityUtilization}%`}</span>
                            </div>
                            {stats.capacityUtilization === null ? (
                                <p className="mt-4 text-sm text-muted-foreground">No capacity limits are set for the selected sections.</p>
                            ) : (
                                <>
                                    <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-muted">
                                        <div className="h-full rounded-full bg-gold transition-all" style={{ width: `${stats.capacityUtilization}%` }} />
                                    </div>
                                    <p className="mt-2 text-xs text-muted-foreground">Based on enrolled students in sections with a seat limit.</p>
                                </>
                            )}
                        </section>

                        <section className="rounded-2xl border bg-card p-5 shadow-sm sm:p-6">
                            <p className="text-xs font-semibold tracking-widest text-primary uppercase">Learning formats</p>
                            <h2 className="mt-1 text-lg font-semibold">Delivery mix</h2>
                            {deliveryModes.length > 0 ? (
                                <div className="mt-4 space-y-3">
                                    {deliveryModes.map((item) => (
                                        <div key={item.mode} className="flex items-center justify-between gap-3 text-sm">
                                            <span className="capitalize">{deliveryLabels[item.mode] ?? item.mode.replaceAll('_', ' ')}</span>
                                            <span className="text-muted-foreground">{item.sections} {item.sections === 1 ? 'section' : 'sections'} · {item.enrolled} enrolled</span>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p className="mt-3 text-sm text-muted-foreground">No course sections are available for this filter.</p>
                            )}
                        </section>
                    </div>
                </div>

                <p className="text-center text-xs text-muted-foreground">
                    Analytics are calculated from current school records.
                </p>
            </div>
        </AppLayout>
    );
}
