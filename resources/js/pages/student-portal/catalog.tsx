import { Head, Link, router } from '@inertiajs/react';
import { ArrowRight, BookOpen, CalendarDays, Clock3, GraduationCap, Search, Users } from 'lucide-react';
import Swal from 'sweetalert2';
import 'sweetalert2/dist/sweetalert2.min.css';
import { useMemo, useState } from 'react';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';

interface Student {
    id: number;
    name: string;
}

interface CourseSection {
    id: number;
    course_name: string;
    credit_hours: number;
    teacher_name: string;
    term_name: string;
    term_start_date: string;
    term_end_date: string;
    section_name: string | null;
    delivery_mode: 'in_person' | 'online_live' | 'on_demand' | 'hybrid';
    schedule_days: string[];
    start_time: string | null;
    end_time: string | null;
    max_capacity: number | null;
    enrolled_count: number;
    waitlist_count: number;
    enrollment_status: 'enrolled' | 'waitlisted' | null;
    waitlist_position: number | null;
    prerequisites: string[];
}

interface Props {
    student: Student | null;
    sections: CourseSection[];
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Course catalog', href: '/catalog' },
];

const deliveryLabels: Record<CourseSection['delivery_mode'], string> = {
    in_person: 'On campus',
    online_live: 'Live online',
    on_demand: 'On demand',
    hybrid: 'Hybrid',
};

const formatTime = (time: string | null) =>
    time ? new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' }).format(new Date(`1970-01-01T${time}`)) : '';

export default function Catalog({ student, sections }: Props) {
    const [search, setSearch] = useState('');
    const [termFilter, setTermFilter] = useState('');
    const [modeFilter, setModeFilter] = useState('');

    const terms = useMemo(
        () => [...new Set(sections.map((section) => section.term_name))],
        [sections],
    );

    const filteredSections = useMemo(() => {
        const query = search.trim().toLowerCase();

        return sections.filter((section) => {
            const matchesSearch =
                !query ||
                `${section.course_name} ${section.teacher_name} ${section.term_name}`
                    .toLowerCase()
                    .includes(query);
            return (
                matchesSearch &&
                (!termFilter || section.term_name === termFilter) &&
                (!modeFilter || section.delivery_mode === modeFilter)
            );
        });
    }, [modeFilter, search, sections, termFilter]);

    const enroll = async (section: CourseSection) => {
        const result = await Swal.fire({
            title: `Enroll in ${section.course_name}?`,
            text: `${section.section_name ? `${section.section_name} · ` : ''}${deliveryLabels[section.delivery_mode]} · ${section.term_name}`,
            icon: 'question',
            showCancelButton: true,
            confirmButtonText: section.max_capacity !== null && section.enrolled_count >= section.max_capacity
                ? 'Join waitlist'
                : 'Confirm enrollment',
            cancelButtonText: 'Not now',
            reverseButtons: true,
            buttonsStyling: false,
            customClass: {
                popup: 'rounded-2xl border border-border bg-background text-foreground shadow-2xl',
                title: 'text-xl font-semibold text-foreground',
                htmlContainer: 'text-sm text-muted-foreground',
                actions: 'gap-2',
                confirmButton: 'rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition hover:bg-primary/90',
                cancelButton: 'rounded-md border bg-background px-4 py-2 text-sm font-medium transition hover:bg-muted',
            },
        });

        if (!result.isConfirmed) return;

        router.post(`/catalog/sections/${section.id}/enroll`, {}, {
            preserveScroll: true,
            onSuccess: () => {
                void Swal.fire({
                    toast: true,
                    position: 'top-end',
                    icon: 'success',
                    title: 'Enrollment request processed',
                    text: 'Check My Classes for your enrollment or waitlist status.',
                    showConfirmButton: false,
                    timer: 3200,
                    timerProgressBar: true,
                });
            },
            onError: (errors) => {
                void Swal.fire({
                    title: 'Unable to enroll',
                    text: Object.values(errors).join(' ') || 'Please review your enrollment and try again.',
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
            <Head title="Course catalog" />

            <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 p-4 sm:p-6">
                <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                    <div>
                        <p className="text-sm font-medium text-primary">Student portal</p>
                        <h1 className="text-2xl font-semibold tracking-tight">Explore classes</h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Browse your school&apos;s current term offerings and choose a learning format that works for you.
                        </p>
                    </div>
                    <Link
                        href="/my-classes"
                        className="inline-flex h-9 items-center justify-center gap-2 rounded-md border bg-background px-3 text-sm font-medium transition hover:bg-muted"
                    >
                        My classes
                        <ArrowRight className="size-4" />
                    </Link>
                </header>

                {!student && (
                    <div className="rounded-xl border border-gold/30 bg-gold/5 p-4 text-sm">
                        <p className="font-medium">Your account is not linked to a student profile.</p>
                        <p className="mt-1 text-muted-foreground">
                            Ask your school administrator to link your account before enrolling.
                        </p>
                    </div>
                )}

                <section className="grid gap-3 rounded-xl border bg-card p-4 shadow-sm md:grid-cols-[1fr_220px_200px]">
                    <label className="relative">
                        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                        <input
                            type="search"
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Search course, teacher, or term"
                            aria-label="Search course catalog"
                            className="h-10 w-full rounded-md border bg-background pr-3 pl-9 text-sm outline-none ring-offset-background focus:ring-2 focus:ring-ring"
                        />
                    </label>
                    <select
                        value={termFilter}
                        onChange={(event) => setTermFilter(event.target.value)}
                        aria-label="Filter by term"
                        className="h-10 rounded-md border bg-background px-3 text-sm"
                    >
                        <option value="">All open terms</option>
                        {terms.map((term) => <option key={term} value={term}>{term}</option>)}
                    </select>
                    <select
                        value={modeFilter}
                        onChange={(event) => setModeFilter(event.target.value)}
                        aria-label="Filter by class format"
                        className="h-10 rounded-md border bg-background px-3 text-sm"
                    >
                        <option value="">All formats</option>
                        {Object.entries(deliveryLabels).map(([value, label]) => (
                            <option key={value} value={value}>{label}</option>
                        ))}
                    </select>
                </section>

                {filteredSections.length === 0 ? (
                    <div className="rounded-xl border border-dashed bg-card p-12 text-center">
                        <BookOpen className="mx-auto size-8 text-muted-foreground" />
                        <h2 className="mt-3 font-semibold">No classes found</h2>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Try adjusting your search or check back when registration opens.
                        </p>
                    </div>
                ) : (
                    <div className="grid gap-4 lg:grid-cols-2">
                        {filteredSections.map((section) => {
                            const isFull = section.max_capacity !== null &&
                                section.enrolled_count >= section.max_capacity;
                            const alreadyRequested = section.enrollment_status !== null;

                            return (
                                <article key={section.id} className="flex flex-col rounded-xl border bg-card shadow-sm">
                                    <div className="flex-1 p-5">
                                        <div className="flex flex-wrap items-start justify-between gap-3">
                                            <div>
                                                <h2 className="text-lg font-semibold">{section.course_name}</h2>
                                                <p className="mt-1 text-sm text-muted-foreground">
                                                    {section.section_name ? `Section ${section.section_name} · ` : ''}
                                                    {section.teacher_name}
                                                </p>
                                                <p className="mt-1 text-xs text-muted-foreground">{section.credit_hours} credit hours</p>
                                            </div>
                                            <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">
                                                {deliveryLabels[section.delivery_mode]}
                                            </span>
                                        </div>

                                        <div className="mt-5 grid gap-3 text-sm sm:grid-cols-2">
                                            <div className="flex items-start gap-2.5">
                                                <CalendarDays className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                                                <div>
                                                    <p className="font-medium">{section.term_name}</p>
                                                    <p className="text-xs text-muted-foreground">
                                                        {section.term_start_date} – {section.term_end_date}
                                                    </p>
                                                </div>
                                            </div>
                                            {section.delivery_mode !== 'on_demand' && (
                                                <div className="flex items-start gap-2.5">
                                                    <Clock3 className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                                                    <div>
                                                        <p className="font-medium">
                                                            {section.schedule_days.map((day) => day.toUpperCase()).join(', ')}
                                                        </p>
                                                        <p className="text-xs text-muted-foreground">
                                                            {formatTime(section.start_time)} – {formatTime(section.end_time)}
                                                        </p>
                                                    </div>
                                                </div>
                                            )}
                                            <div className="flex items-start gap-2.5">
                                                <Users className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                                                <div>
                                                    <p className="font-medium">
                                                        {section.max_capacity === null
                                                            ? `${section.enrolled_count} enrolled`
                                                            : `${section.enrolled_count} / ${section.max_capacity} seats`}
                                                    </p>
                                                    <p className="text-xs text-muted-foreground">
                                                        {section.waitlist_position !== null
                                                            ? `You are #${section.waitlist_position} on the waitlist`
                                                            : isFull ? `${section.waitlist_count} on waitlist` : 'Seats available'}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>

                                        {section.prerequisites.length > 0 && (
                                            <div className="mt-4 rounded-lg bg-muted/40 p-3 text-xs">
                                                <p className="font-medium">Prerequisites</p>
                                                <p className="mt-1 text-muted-foreground">{section.prerequisites.join(', ')}</p>
                                            </div>
                                        )}
                                    </div>

                                    <div className="flex items-center justify-between gap-3 border-t bg-muted/20 px-5 py-3">
                                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                            <GraduationCap className="size-4" />
                                            {section.delivery_mode === 'on_demand' ? 'Self-paced learning' : 'Scheduled class'}
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => void enroll(section)}
                                            disabled={!student || alreadyRequested}
                                            className="h-9 rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                            {section.enrollment_status === 'enrolled'
                                                ? 'Enrolled'
                                                : section.enrollment_status === 'waitlisted'
                                                  ? 'Waitlisted'
                                                  : isFull
                                                    ? 'Join waitlist'
                                                    : 'Enroll'}
                                        </button>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
