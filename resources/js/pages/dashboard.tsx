import { Head, Link } from '@inertiajs/react';
import {
    ArrowRight,
    ArrowUpRight,
    BookOpen,
    Building2,
    CalendarDays,
    CheckCircle2,
    ClipboardCheck,
    GraduationCap,
    Library,
    MapPin,
    MonitorPlay,
    ShieldCheck,
    Sparkles,
    Users,
} from 'lucide-react';
import { useState } from 'react';
import PendingInvitationsModal from '@/components/pending-invitations-modal';
import { dashboard } from '@/routes';
import type { DashboardInvitation } from '@/types';

interface DashboardStat {
    key: string;
    label: string;
    value: number;
    detail: string;
    href: string;
}

interface QuickAction {
    label: string;
    description: string;
    href: string;
    icon: string;
}

interface ClassItem {
    id: number;
    sectionId: number | null;
    course: string;
    term: string;
    status: 'enrolled' | 'waitlisted';
    deliveryMode: string;
}

interface TeachingSection {
    id: number;
    courseId: number;
    course: string;
    section: string | null;
    term: string;
    deliveryMode: string;
    enrolledCount: number;
    waitlistedCount: number;
}

interface AcademicTerm {
    id: number;
    name: string;
    startDate: string;
    endDate: string;
    sectionsCount: number;
}

interface Props {
    pendingInvitations?: DashboardInvitation[];
    schoolName: string;
    roleName: string;
    stats: DashboardStat[];
    quickActions: QuickAction[];
    myClasses: ClassItem[];
    teachingSections: TeachingSection[];
    upcomingTerms: AcademicTerm[];
    studentProfileLinked: boolean;
    studentProfileRequired: boolean;
    teacherProfileLinked: boolean;
    canManageCourseContent: boolean;
}

const statIcons: Record<string, typeof Users> = {
    students: GraduationCap,
    courses: BookOpen,
    teachers: Users,
    enrollments: ClipboardCheck,
    waitlisted: CalendarDays,
    'my-classes': CalendarDays,
    'open-sections': Library,
    users: ShieldCheck,
};

const actionIcons: Record<string, typeof Users> = {
    book: BookOpen,
    calendar: CalendarDays,
    student: GraduationCap,
    course: Library,
    setup: ClipboardCheck,
    users: Users,
};

const deliveryLabels: Record<string, string> = {
    in_person: 'On campus',
    online_live: 'Live online',
    on_demand: 'On demand',
    hybrid: 'Hybrid',
};

export default function Dashboard({
    pendingInvitations = [],
    schoolName,
    roleName,
    stats,
    quickActions,
    myClasses,
    teachingSections,
    upcomingTerms,
    studentProfileLinked,
    studentProfileRequired,
    teacherProfileLinked,
    canManageCourseContent,
}: Props) {
    const [showInvitations, setShowInvitations] = useState(true);

    return (
        <>
            <Head title="Dashboard" />
            <PendingInvitationsModal
                invitations={pendingInvitations}
                open={pendingInvitations.length > 0 && showInvitations}
                onOpenChange={setShowInvitations}
            />

            <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-7 p-4 sm:p-6 lg:p-8">
                <section className="relative isolate overflow-hidden rounded-3xl bg-[#102c3b] px-6 py-8 text-white shadow-xl sm:px-9 sm:py-10">
                    <div className="absolute -top-24 -right-20 -z-10 size-80 rounded-full bg-teal-300/10 blur-3xl" />
                    <div className="absolute -bottom-36 left-1/3 -z-10 size-80 rounded-full bg-amber-300/10 blur-3xl" />
                    <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
                        <div className="max-w-2xl">
                            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-medium text-teal-100">
                                <Building2 className="size-3.5" />
                                {schoolName}
                                <span className="text-white/40">/</span>
                                {roleName}
                            </div>
                            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                                Your Mindful University journey starts here.
                            </h1>
                            <p className="mt-3 max-w-xl text-sm leading-6 text-slate-200 sm:text-base">
                                A clear view of your learning, school activity, and the next step you can take.
                            </p>
                        </div>
                        {quickActions.length > 0 && (
                            <Link
                                href={quickActions[0].href}
                                className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#e6bd70] px-5 text-sm font-semibold text-[#1f2b2c] shadow-lg transition hover:bg-[#f0ce8b]"
                            >
                                {quickActions[0].label}
                                <ArrowRight className="size-4" />
                            </Link>
                        )}
                    </div>
                    <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-white/10 pt-5 text-xs text-slate-300">
                        <span className="inline-flex items-center gap-2">
                            <CheckCircle2 className="size-4 text-teal-300" />
                            Your school workspace
                        </span>
                        <span className="inline-flex items-center gap-2">
                            <ShieldCheck className="size-4 text-amber-200" />
                            Access tailored to your role
                        </span>
                    </div>
                </section>

                {studentProfileRequired && (
                    <section className="flex flex-col gap-3 rounded-2xl border border-amber-500/25 bg-amber-500/5 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                        <div>
                            <h2 className="text-sm font-semibold">Connect your student profile</h2>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Ask your school administrator to link your account before enrolling in classes.
                            </p>
                        </div>
                        <Link href="/catalog" className="inline-flex h-9 shrink-0 items-center gap-2 rounded-lg border bg-background px-3 text-sm font-medium hover:bg-muted">
                            Preview catalog <ArrowRight className="size-4" />
                        </Link>
                    </section>
                )}

                {stats.length > 0 && (
                    <section aria-label="Overview" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                        {stats.map((stat) => {
                            const Icon = statIcons[stat.key] ?? Sparkles;
                            return (
                                <Link
                                    key={stat.key}
                                    href={stat.href}
                                    className="group rounded-2xl border bg-card p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md"
                                >
                                    <div className="flex items-start justify-between gap-4">
                                        <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                                            <Icon className="size-5" />
                                        </span>
                                        <ArrowUpRight className="size-4 text-muted-foreground transition group-hover:text-primary" />
                                    </div>
                                    <p className="mt-5 text-3xl font-semibold tracking-tight">{stat.value}</p>
                                    <p className="mt-1 text-sm font-medium">{stat.label}</p>
                                    <p className="mt-1 text-xs text-muted-foreground">{stat.detail}</p>
                                </Link>
                            );
                        })}
                    </section>
                )}

                <div className="grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(280px,0.8fr)]">
                    <section className="rounded-2xl border bg-card shadow-sm">
                        {studentProfileLinked ? (
                            <>
                                <div className="flex items-center justify-between border-b p-5 sm:px-6">
                                    <div>
                                        <p className="text-xs font-semibold tracking-widest text-primary uppercase">Student portal</p>
                                        <h2 className="mt-1 text-lg font-semibold">Your learning</h2>
                                    </div>
                                    <Link href="/my-classes" className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
                                        My classes <ArrowRight className="size-4" />
                                    </Link>
                                </div>
                                {myClasses.length > 0 ? (
                                    <div className="divide-y">
                                        {myClasses.map((classItem) => (
                                            <div key={classItem.id} className="flex flex-wrap items-center justify-between gap-4 px-5 py-4 sm:px-6">
                                                <div className="flex min-w-0 items-center gap-3">
                                                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted text-foreground">
                                                        {classItem.deliveryMode === 'online_live' ? <MonitorPlay className="size-5" /> : <BookOpen className="size-5" />}
                                                    </span>
                                                    <div className="min-w-0">
                                                        <p className="truncate font-medium">{classItem.course}</p>
                                                        <p className="mt-0.5 text-xs text-muted-foreground">{classItem.term} · {deliveryLabels[classItem.deliveryMode] ?? 'Class'}</p>
                                                    </div>
                                                </div>
                                                <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                                                    classItem.status === 'enrolled'
                                                        ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                                                        : 'bg-amber-500/10 text-amber-700 dark:text-amber-300'
                                                }`}>
                                                    {classItem.status === 'waitlisted' ? 'Waitlisted' : 'Enrolled'}
                                                </span>
                                                {classItem.status === 'enrolled' &&
                                                    classItem.deliveryMode === 'on_demand' &&
                                                    classItem.sectionId && (
                                                        <Link
                                                            href={`/my-classes/${classItem.sectionId}/learn`}
                                                            className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
                                                        >
                                                            Continue learning <ArrowRight className="size-4" />
                                                        </Link>
                                                    )}
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="px-6 py-10 text-center">
                                        <BookOpen className="mx-auto size-8 text-muted-foreground" />
                                        <h3 className="mt-3 font-medium">Your next class is waiting</h3>
                                        <p className="mt-1 text-sm text-muted-foreground">Explore current offerings and choose how you want to learn.</p>
                                        <Link href="/catalog" className="mt-4 inline-flex h-9 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90">
                                            Browse catalog <ArrowRight className="size-4" />
                                        </Link>
                                    </div>
                                )}
                            </>
                        ) : teacherProfileLinked ? (
                            <>
                                <div className="flex items-center justify-between border-b p-5 sm:px-6">
                                    <div>
                                        <p className="text-xs font-semibold tracking-widest text-primary uppercase">Faculty workspace</p>
                                        <h2 className="mt-1 text-lg font-semibold">Your teaching</h2>
                                    </div>
                                    <span className="text-xs text-muted-foreground">{teachingSections.length} recent sections</span>
                                </div>
                                {teachingSections.length > 0 ? (
                                    <div className="divide-y">
                                        {teachingSections.map((section) => (
                                            <div key={section.id} className="flex flex-wrap items-center justify-between gap-4 px-5 py-4 sm:px-6">
                                                <div className="min-w-0">
                                                    <p className="truncate font-medium">{section.course}</p>
                                                    <p className="mt-0.5 text-xs text-muted-foreground">
                                                        {[section.section, section.term, deliveryLabels[section.deliveryMode] ?? 'Class'].filter(Boolean).join(' · ')}
                                                    </p>
                                                    <p className="mt-2 text-xs text-muted-foreground">
                                                        {section.enrolledCount} enrolled · {section.waitlistedCount} waitlisted
                                                    </p>
                                                </div>
                                                {canManageCourseContent && (
                                                    <Link href={`/courses/${section.courseId}/modules`} className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
                                                        Manage content <ArrowRight className="size-4" />
                                                    </Link>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="px-6 py-10 text-center">
                                        <BookOpen className="mx-auto size-8 text-muted-foreground" />
                                        <h3 className="mt-3 font-medium">No sections assigned yet</h3>
                                        <p className="mt-1 text-sm text-muted-foreground">Your school administrator can assign you to a course section.</p>
                                    </div>
                                )}
                            </>
                        ) : upcomingTerms.length > 0 ? (
                            <>
                                <div className="border-b p-5 sm:px-6">
                                    <p className="text-xs font-semibold tracking-widest text-primary uppercase">Academic calendar</p>
                                    <h2 className="mt-1 text-lg font-semibold">Upcoming terms</h2>
                                </div>
                                <div className="divide-y">
                                    {upcomingTerms.map((term) => (
                                        <div key={term.id} className="flex items-center justify-between gap-4 px-5 py-4 sm:px-6">
                                            <div className="flex items-center gap-3">
                                                <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                                                    <CalendarDays className="size-5" />
                                                </span>
                                                <div>
                                                    <p className="font-medium">{term.name}</p>
                                                    <p className="text-xs text-muted-foreground">{term.startDate} – {term.endDate}</p>
                                                </div>
                                            </div>
                                            <span className="text-xs text-muted-foreground">{term.sectionsCount} sections</span>
                                        </div>
                                    ))}
                                </div>
                                <div className="border-t px-5 py-3 sm:px-6">
                                    <Link href="/academic-sections" className="text-sm font-medium text-primary hover:underline">
                                        Manage terms &amp; sections
                                    </Link>
                                </div>
                            </>
                        ) : (
                            <div className="p-6 sm:p-8">
                                <div className="flex size-11 items-center justify-center rounded-xl bg-amber-500/10 text-amber-700 dark:text-amber-300">
                                    <Sparkles className="size-5" />
                                </div>
                                <h2 className="mt-4 text-lg font-semibold">A workspace built around your role</h2>
                                <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
                                    Use your shortcuts to get to the tools and information available to your account.
                                </p>
                                {quickActions.length === 0 && (
                                    <p className="mt-4 rounded-xl border border-dashed p-4 text-sm text-muted-foreground">
                                        Your account does not have any school permissions yet. Ask an administrator to assign a role.
                                    </p>
                                )}
                            </div>
                        )}
                    </section>

                    <aside className="space-y-6">
                        <section className="rounded-2xl border bg-card p-5 shadow-sm sm:p-6">
                            <div>
                                <p className="text-xs font-semibold tracking-widest text-primary uppercase">Shortcuts</p>
                                <h2 className="mt-1 text-lg font-semibold">Take your next step</h2>
                            </div>
                            {quickActions.length > 0 ? (
                                <div className="mt-4 space-y-2">
                                    {quickActions.map((action) => {
                                        const Icon = actionIcons[action.icon] ?? ArrowRight;
                                        return (
                                            <Link
                                                key={action.href}
                                                href={action.href}
                                                className="group flex items-center gap-3 rounded-xl border p-3 transition hover:border-primary/30 hover:bg-muted/40"
                                            >
                                                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-primary">
                                                    <Icon className="size-4" />
                                                </span>
                                                <span className="min-w-0 flex-1">
                                                    <span className="block text-sm font-medium">{action.label}</span>
                                                    <span className="mt-0.5 block text-xs text-muted-foreground">{action.description}</span>
                                                </span>
                                                <ArrowUpRight className="size-4 shrink-0 text-muted-foreground transition group-hover:text-primary" />
                                            </Link>
                                        );
                                    })}
                                </div>
                            ) : (
                                <p className="mt-4 text-sm text-muted-foreground">
                                    No shortcuts are available for this role yet.
                                </p>
                            )}
                        </section>

                        <section className="overflow-hidden rounded-2xl border bg-gradient-to-br from-amber-50 to-white p-5 shadow-sm dark:from-amber-950/30 dark:to-card sm:p-6">
                            <div className="flex items-start justify-between">
                                <span className="flex size-10 items-center justify-center rounded-xl bg-amber-500/15 text-amber-800 dark:text-amber-200">
                                    <MapPin className="size-5" />
                                </span>
                                <span className="rounded-full border border-amber-900/10 px-2.5 py-1 text-[10px] font-semibold tracking-widest text-amber-900/70 uppercase dark:text-amber-100/70">
                                    Mindful University
                                </span>
                            </div>
                            <h2 className="mt-5 font-semibold">Learning that fits your life</h2>
                            <p className="mt-2 text-sm leading-6 text-muted-foreground">
                                Choose an on-campus, live online, hybrid, or self-paced path through your school&apos;s course catalog.
                            </p>
                            {studentProfileLinked && (
                                <Link href="/catalog" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline">
                                    Explore classes <ArrowRight className="size-4" />
                                </Link>
                            )}
                        </section>
                    </aside>
                </div>
            </div>
        </>
    );
}

Dashboard.layout = (props: { currentTeam?: { slug: string } | null }) => ({
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: props.currentTeam ? dashboard(props.currentTeam.slug) : '/dashboard',
        },
    ],
});
