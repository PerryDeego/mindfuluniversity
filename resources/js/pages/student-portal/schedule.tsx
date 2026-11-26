import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, CalendarDays, Clock3, MapPin } from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';

interface TimetableRow {
    section_id: number;
    course: string;
    section_name: string | null;
    teacher: string;
    days: string[];
    start_time: string | null;
    end_time: string | null;
    room: string | null;
    delivery_mode: string;
    meeting_url: string | null;
    exam_dates: string[];
}

interface CalendarEvent {
    type: string;
    title: string;
    date: string;
    detail: string | null;
}

interface AttendanceRow {
    id: number;
    course: string;
    recorded_on: string;
    status: string;
    minutes_late: number | null;
    notes: string | null;
}

interface Props {
    student: { name: string; grade: string };
    timetable: TimetableRow[];
    events: CalendarEvent[];
    attendance: AttendanceRow[];
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Student center', href: '/student-center' },
    { title: 'Schedule & calendar', href: '/my-schedule' },
];

const formatTime = (time: string | null) =>
    time ? new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' }).format(new Date(`1970-01-01T${time}`)) : 'TBA';

export default function StudentSchedule({ student, timetable, events, attendance }: Props) {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Schedule & calendar" />
            <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 p-4 sm:p-6">
                <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <p className="text-sm font-medium text-primary">{student.name} · Grade {student.grade}</p>
                        <h1 className="text-2xl font-semibold tracking-tight">Schedule & academic calendar</h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Weekly classes, room assignments, exams, due dates, and campus events in one place.
                        </p>
                    </div>
                    <Link href="/student-center" className="inline-flex h-9 items-center gap-2 rounded-md border bg-background px-3 text-sm font-medium transition hover:bg-muted">
                        <ArrowLeft className="size-4" />
                        Student center
                    </Link>
                </header>

                <section className="rounded-2xl border bg-card p-5 shadow-sm">
                    <h2 className="flex items-center gap-2 font-semibold"><CalendarDays className="size-5 text-primary" />Weekly timetable</h2>
                    <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                        {timetable.map((row) => (
                            <article key={row.section_id} className="rounded-xl border bg-background p-4">
                                <h3 className="font-medium">{row.course}</h3>
                                <p className="text-xs text-muted-foreground">{row.section_name ?? row.delivery_mode.replaceAll('_', ' ')} · {row.teacher}</p>
                                <dl className="mt-3 space-y-2 text-sm">
                                    <div className="flex items-center gap-2"><Clock3 className="size-4 text-muted-foreground" /><dt className="sr-only">Time</dt><dd>{row.days.join(', ') || 'Schedule TBA'} · {formatTime(row.start_time)}–{formatTime(row.end_time)}</dd></div>
                                    <div className="flex items-center gap-2"><MapPin className="size-4 text-muted-foreground" /><dt className="sr-only">Location</dt><dd>{row.room ?? 'Room TBA'}</dd></div>
                                </dl>
                                {row.exam_dates.length > 0 && (
                                    <p className="mt-3 text-xs text-muted-foreground">Exams: {row.exam_dates.map((date) => date.slice(0, 10)).join(', ')}</p>
                                )}
                                {row.meeting_url && (
                                    <a href={row.meeting_url} target="_blank" rel="noreferrer" className="mt-3 inline-block text-sm font-medium text-primary hover:underline">Join live class</a>
                                )}
                            </article>
                        ))}
                        {timetable.length === 0 && <p className="text-sm text-muted-foreground">No active classes are on your timetable.</p>}
                    </div>
                </section>

                <div className="grid gap-6 lg:grid-cols-2">
                    <section className="rounded-2xl border bg-card p-5 shadow-sm">
                        <h2 className="font-semibold">Upcoming dates</h2>
                        <div className="mt-4 divide-y">
                            {events.map((event, index) => (
                                <div key={`${event.type}-${event.title}-${index}`} className="flex items-start justify-between gap-4 py-3">
                                    <div>
                                        <p className="font-medium">{event.title}</p>
                                        <p className="text-xs capitalize text-muted-foreground">{event.type}{event.detail ? ` · ${event.detail}` : ''}</p>
                                    </div>
                                    <time className="shrink-0 text-sm text-muted-foreground">{event.date}</time>
                                </div>
                            ))}
                            {events.length === 0 && <p className="py-4 text-sm text-muted-foreground">No scheduled dates yet.</p>}
                        </div>
                    </section>

                    <section className="rounded-2xl border bg-card p-5 shadow-sm">
                        <h2 className="font-semibold">Attendance</h2>
                        <div className="mt-4 overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="text-xs uppercase text-muted-foreground"><tr><th className="pb-2">Date</th><th className="pb-2">Course</th><th className="pb-2">Status</th></tr></thead>
                                <tbody className="divide-y">
                                    {attendance.map((row) => (
                                        <tr key={row.id}>
                                            <td className="py-2">{row.recorded_on}</td>
                                            <td className="py-2">{row.course}</td>
                                            <td className="py-2 capitalize">{row.status}{row.minutes_late ? ` (${row.minutes_late}m late)` : ''}</td>
                                        </tr>
                                    ))}
                                    {attendance.length === 0 && <tr><td colSpan={3} className="py-4 text-muted-foreground">No attendance records yet.</td></tr>}
                                </tbody>
                            </table>
                        </div>
                    </section>
                </div>
            </div>
        </AppLayout>
    );
}
