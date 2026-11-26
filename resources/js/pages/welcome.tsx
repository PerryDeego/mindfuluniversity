import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    ArrowUpRight,
    BookOpen,
    Check,
    GraduationCap,
    Layers3,
    LockKeyhole,
    MonitorPlay,
    Sparkles,
    UsersRound,
} from 'lucide-react';
import { dashboard, login, register } from '@/routes';

const learningModes = [
    {
        title: 'On campus',
        description: 'Learn together with a familiar classroom rhythm and in-person guidance.',
        icon: UsersRound,
        accent: 'bg-gold/15 text-gold',
    },
    {
        title: 'Live online',
        description: 'Join scheduled classes from wherever you learn best.',
        icon: MonitorPlay,
        accent: 'bg-crimson/15 text-crimson',
    },
    {
        title: 'On demand',
        description: 'Move through self-paced offerings on your own schedule.',
        icon: Layers3,
        accent: 'bg-gold/10 text-gold',
    },
];

const schoolTools = [
    'Build course offerings and academic terms',
    'Manage students, teachers, and school accounts',
    'Coordinate enrollment, capacity, and waitlists',
];

export default function Welcome() {
    const { auth, currentTeam } = usePage().props;
    const dashboardUrl = currentTeam ? dashboard(currentTeam.slug) : '/dashboard';

    return (
        <>
            <Head title="Mindful University" />
            <div className="min-h-screen overflow-hidden bg-background text-foreground">
                <header className="relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between px-5 py-5 sm:px-8 lg:px-10">
                    <a href="#home" className="flex items-center gap-3" aria-label="Mindful University home">
                        <span className="flex size-11 items-center justify-center rounded-2xl bg-gold text-ink shadow-sm">
                            <GraduationCap className="size-6" />
                        </span>
                        <span>
                            <span className="block text-sm leading-tight font-bold tracking-tight">Mindful</span>
                            <span className="block text-[11px] leading-tight font-medium tracking-[0.18em] text-muted-foreground uppercase">University</span>
                        </span>
                    </a>

                    <nav className="hidden items-center gap-7 md:flex">
                        <a href="#learning" className="text-sm font-medium text-muted-foreground transition hover:text-foreground">Learning formats</a>
                        <a href="#schools" className="text-sm font-medium text-muted-foreground transition hover:text-foreground">For schools</a>
                    </nav>

                    <div className="flex items-center gap-2 sm:gap-3">
                        {auth.user ? (
                            <Link
                                href={dashboardUrl}
                                className="inline-flex h-10 items-center gap-2 rounded-xl bg-gold px-4 text-sm font-semibold text-ink shadow-sm transition hover:bg-gold-soft"
                            >
                                Dashboard <ArrowRight className="size-4" />
                            </Link>
                        ) : (
                            <>
                                <Link href={login()} className="hidden h-10 items-center rounded-xl px-3 text-sm font-semibold text-foreground transition hover:bg-white/5 sm:inline-flex">
                                    Log in
                                </Link>
                                <Link href={register()} className="inline-flex h-10 items-center gap-2 rounded-xl bg-gold px-4 text-sm font-semibold text-ink shadow-sm transition hover:bg-gold-soft">
                                    Get started <ArrowRight className="size-4" />
                                </Link>
                            </>
                        )}
                    </div>
                </header>

                <main id="home">
                    <section className="relative mx-auto grid w-full max-w-7xl items-center gap-12 px-5 pt-8 pb-16 sm:px-8 sm:pt-12 sm:pb-20 lg:grid-cols-[1.05fr_0.95fr] lg:px-10 lg:pt-16">
                        <div className="absolute -top-32 left-1/2 -z-0 size-[32rem] -translate-x-1/2 rounded-full bg-crimson/10 blur-3xl lg:left-[60%]" />
                        <div className="relative z-10">
                            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-gold/20 bg-card/70 px-3.5 py-2 text-xs font-semibold text-gold shadow-sm">
                                <Sparkles className="size-3.5 text-gold" />
                                Your school. Your pace. Your next chapter.
                            </div>
                            <h1 className="max-w-2xl text-4xl leading-[1.08] font-semibold tracking-[-0.045em] sm:text-5xl lg:text-6xl">
                                Make learning fit the way you <span className="text-gold">live.</span>
                            </h1>
                            <p className="mt-6 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
                                Mindful University brings your courses, instructors, and school community into one thoughtful learning experience—from live classes to flexible, on-demand study.
                            </p>

                            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                                <Link
                                    href={auth.user ? dashboardUrl : register()}
                                    className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-gold px-6 text-sm font-semibold text-ink shadow-lg shadow-gold/10 transition hover:-translate-y-0.5 hover:bg-gold-soft"
                                >
                                    {auth.user ? 'Open your dashboard' : 'Create your school'}
                                    <ArrowRight className="size-4" />
                                </Link>
                                <a href="#learning" className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-border bg-card/60 px-6 text-sm font-semibold transition hover:bg-card">
                                    Discover how it works
                                </a>
                            </div>

                            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs font-medium text-muted-foreground">
                                <span className="inline-flex items-center gap-2"><Check className="size-4 text-gold" /> Flexible class formats</span>
                                <span className="inline-flex items-center gap-2"><Check className="size-4 text-gold" /> One connected school portal</span>
                            </div>
                        </div>

                        <div className="relative z-10 mx-auto w-full max-w-xl lg:ml-auto">
                            <div className="absolute -top-6 -right-4 size-28 rounded-full border border-gold/40 bg-gold/10 blur-sm" />
                            <div className="absolute -bottom-7 -left-7 size-36 rounded-full bg-crimson/10 blur-2xl" />
                            <div className="relative rounded-[2rem] border border-gold/20 bg-card/80 p-3 shadow-[0_30px_90px_-40px_rgba(0,0,0,0.8)] backdrop-blur-xl">
                                <div className="overflow-hidden rounded-[1.45rem] bg-ink-raised">
                                    <div className="flex items-center justify-between border-b border-gold/10 px-5 py-4">
                                        <div className="flex items-center gap-3">
                                            <span className="flex size-9 items-center justify-center rounded-xl bg-gold text-ink">
                                                <BookOpen className="size-4.5" />
                                            </span>
                                            <div>
                                                <p className="text-sm font-semibold">Learning, in balance</p>
                                                <p className="text-[11px] text-muted-foreground">A glimpse into your portal</p>
                                            </div>
                                        </div>
                                        <span className="rounded-full bg-gold/15 px-2.5 py-1 text-[10px] font-semibold text-gold">YOUR CAMPUS</span>
                                    </div>

                                    <div className="p-5">
                                        <div className="flex items-end justify-between gap-4">
                                            <div>
                                                <p className="text-xs font-medium text-muted-foreground">Choose your way to learn</p>
                                                <h2 className="mt-1 text-xl font-semibold tracking-tight">A class for every ambition.</h2>
                                            </div>
                                            <span className="hidden size-11 items-center justify-center rounded-2xl bg-gold/15 text-gold sm:flex">
                                                <GraduationCap className="size-5" />
                                            </span>
                                        </div>

                                        <div className="mt-5 space-y-3">
                                            <div className="rounded-2xl bg-card p-4 shadow-sm">
                                                <div className="flex items-start justify-between gap-3">
                                                    <div className="flex items-center gap-3">
                                                        <span className="flex size-10 items-center justify-center rounded-xl bg-crimson/15 text-crimson">
                                                            <MonitorPlay className="size-5" />
                                                        </span>
                                                        <div>
                                                            <p className="text-sm font-semibold">Live online</p>
                                                            <p className="mt-0.5 text-xs text-muted-foreground">Meet your class in real time</p>
                                                        </div>
                                                    </div>
                                                    <span className="rounded-full bg-gold/15 px-2 py-1 text-[10px] font-semibold text-gold">LIVE</span>
                                                </div>
                                                <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-xs text-muted-foreground">
                                                    <span>Instructor-led · Interactive</span>
                                                    <span className="inline-flex items-center gap-1 font-medium text-gold">Explore <ArrowUpRight className="size-3.5" /></span>
                                                </div>
                                            </div>

                                            <div className="grid gap-3 sm:grid-cols-2">
                                                <div className="rounded-2xl bg-card p-4 shadow-sm">
                                                    <span className="flex size-9 items-center justify-center rounded-xl bg-gold/15 text-gold">
                                                        <Layers3 className="size-4.5" />
                                                    </span>
                                                    <p className="mt-3 text-sm font-semibold">On demand</p>
                                                    <p className="mt-1 text-xs leading-5 text-muted-foreground">Progress at your own pace.</p>
                                                </div>
                                                <div className="rounded-2xl bg-card p-4 shadow-sm">
                                                    <span className="flex size-9 items-center justify-center rounded-xl bg-gold/15 text-gold">
                                                        <UsersRound className="size-4.5" />
                                                    </span>
                                                    <p className="mt-3 text-sm font-semibold">On campus</p>
                                                    <p className="mt-1 text-xs leading-5 text-muted-foreground">Learn together, in person.</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="absolute -right-3 bottom-10 hidden items-center gap-3 rounded-2xl border bg-card p-3.5 shadow-lg sm:flex lg:-right-8">
                                <span className="flex size-9 items-center justify-center rounded-xl bg-gold/15 text-gold"><Check className="size-4.5" /></span>
                                <span><span className="block text-xs font-semibold">One connected experience</span><span className="mt-0.5 block text-[11px] text-muted-foreground">From catalog to classroom</span></span>
                            </div>
                        </div>
                    </section>

                    <section id="learning" className="border-y border-border bg-card/40 py-16 sm:py-20">
                        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
                            <div className="mx-auto max-w-2xl text-center">
                                <p className="text-xs font-bold tracking-[0.2em] text-gold uppercase">A learning experience with room to grow</p>
                                <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">More ways to reach your goals.</h2>
                                <p className="mt-4 text-sm leading-6 text-muted-foreground sm:text-base">
                                    Find a format that works for your schedule, your goals, and the way you learn.
                                </p>
                            </div>
                            <div className="mt-10 grid gap-4 md:grid-cols-3">
                                {learningModes.map((mode) => {
                                    const Icon = mode.icon;
                                    return (
                                        <article key={mode.title} className="rounded-2xl border bg-card p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
                                            <span className={`flex size-11 items-center justify-center rounded-xl ${mode.accent}`}>
                                                <Icon className="size-5" />
                                            </span>
                                            <h3 className="mt-5 text-lg font-semibold">{mode.title}</h3>
                                            <p className="mt-2 text-sm leading-6 text-muted-foreground">{mode.description}</p>
                                        </article>
                                    );
                                })}
                            </div>
                        </div>
                    </section>

                    <section id="schools" className="mx-auto grid w-full max-w-7xl gap-10 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-2 lg:items-center lg:px-10">
                        <div>
                            <p className="text-xs font-bold tracking-[0.2em] text-gold uppercase">For schools &amp; educators</p>
                            <h2 className="mt-3 max-w-xl text-3xl font-semibold tracking-tight sm:text-4xl">A calmer way to run the academic day.</h2>
                            <p className="mt-4 max-w-xl text-sm leading-6 text-muted-foreground sm:text-base">
                                Bring your academic operations and student experience together in one school-centered workspace.
                            </p>
                            <ul className="mt-7 space-y-4">
                                {schoolTools.map((tool) => (
                                    <li key={tool} className="flex items-start gap-3 text-sm font-medium">
                                        <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-gold/15 text-gold">
                                            <Check className="size-3.5" />
                                        </span>
                                        {tool}
                                    </li>
                                ))}
                            </ul>
                        </div>
                        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-ink via-ink-raised to-crimson-soft p-7 text-white shadow-xl sm:p-9">
                            <div className="absolute -right-20 -bottom-24 size-64 rounded-full bg-gold/10 blur-3xl" />
                            <div className="relative">
                                <span className="flex size-12 items-center justify-center rounded-2xl bg-white/10 text-gold">
                                    <LockKeyhole className="size-5" />
                                </span>
                                <h3 className="mt-6 text-2xl font-semibold tracking-tight">Designed for your school community.</h3>
                                <p className="mt-3 max-w-md text-sm leading-6 text-white/80">
                                    School administrators can tailor roles and permissions, while students get a focused space to discover classes and manage enrollment.
                                </p>
                                <div className="mt-7 flex flex-wrap gap-2">
                                    {['Role-based access', 'Enrollment tools', 'Student self-service'].map((item) => (
                                        <span key={item} className="rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs text-white/80">{item}</span>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </section>
                </main>

                <footer className="border-t border-border bg-card/40">
                    <div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 py-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-10">
                        <div className="flex items-center gap-2">
                            <GraduationCap className="size-4 text-gold" />
                            <span>Mindful University</span>
                            <span>·</span>
                            <span>Learning with purpose.</span>
                        </div>
                        <div className="flex items-center gap-4">
                            {auth.user ? (
                                <Link href={dashboardUrl} className="font-medium text-foreground hover:text-primary">Go to dashboard</Link>
                            ) : (
                                <>
                                    <Link href={login()} className="font-medium text-foreground hover:text-primary">Log in</Link>
                                    <Link href={register()} className="font-medium text-foreground hover:text-primary">Create your school</Link>
                                </>
                            )}
                        </div>
                    </div>
                </footer>
            </div>
        </>
    );
}
