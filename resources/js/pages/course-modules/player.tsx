import { Head, Link, router } from '@inertiajs/react';
import { ArrowLeft, ArrowRight, BookOpen, Check, CheckCircle2, Clock3, ExternalLink, FileText, Link2, Video } from 'lucide-react';
import Swal from 'sweetalert2';
import 'sweetalert2/dist/sweetalert2.min.css';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';

type LessonType = 'video' | 'reading' | 'file' | 'link';

interface PlayerLesson {
    id: number;
    title: string;
    lessonType: LessonType;
    contentUrl: string | null;
    content: string | null;
    durationMinutes: number | null;
    completed: boolean;
}

interface Module {
    id: number;
    title: string;
    lessons: Array<Pick<PlayerLesson, 'id' | 'title' | 'lessonType' | 'durationMinutes' | 'completed'>>;
}

interface Props {
    section: { id: number; name: string | null; term: string };
    course: { id: number; name: string };
    modules: Module[];
    lesson: PlayerLesson | null;
    completedLessons: number;
    totalLessons: number;
    progressPercent: number;
}

const icons: Record<LessonType, typeof Video> = {
    video: Video,
    reading: FileText,
    file: BookOpen,
    link: Link2,
};

function VideoContent({ url }: { url: string }) {
    const youtubeId = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([A-Za-z0-9_-]{11})/)?.[1];

    return youtubeId ? (
        <div className="aspect-video overflow-hidden rounded-xl bg-black">
            <iframe
                src={`https://www.youtube-nocookie.com/embed/${youtubeId}`}
                title="Lesson video"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
                className="size-full"
            />
        </div>
    ) : (
        <video controls preload="metadata" className="aspect-video w-full rounded-xl bg-black" src={url}>
            Your browser does not support embedded video. Use the link below to open the video.
        </video>
    );
}

export default function CourseModulePlayer({
    section,
    course,
    modules,
    lesson,
    completedLessons,
    totalLessons,
    progressPercent,
}: Props) {
    const lessons = modules.flatMap((module) => module.lessons.map((item) => ({
        ...item,
        moduleTitle: module.title,
    })));
    const currentIndex = lesson ? lessons.findIndex((item) => item.id === lesson.id) : -1;
    const previousLesson = currentIndex > 0 ? lessons[currentIndex - 1] : null;
    const nextLesson = currentIndex >= 0 ? lessons[currentIndex + 1] ?? null : null;
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'My classes', href: '/my-classes' },
        { title: course.name, href: `/my-classes/${section.id}/learn` },
        { title: lesson?.title ?? 'Course player', href: '#' },
    ];

    const toggleCompletion = () => {
        if (!lesson) return;

        router.patch(`/my-classes/${section.id}/lessons/${lesson.id}/progress`, {
            completed: !lesson.completed,
        }, {
            preserveScroll: true,
            onSuccess: () => {
                void Swal.fire({
                    toast: true,
                    position: 'top-end',
                    icon: 'success',
                    title: lesson.completed ? 'Lesson marked incomplete' : 'Lesson completed',
                    showConfirmButton: false,
                    timer: 2000,
                });
            },
            onError: (errors) => {
                void Swal.fire({
                    title: 'Unable to save progress',
                    text: Object.values(errors).join(' ') || 'Please try again.',
                    icon: 'error',
                });
            },
        });
    };

    const lessonHref = (lessonId?: number) => lessonId
        ? `/my-classes/${section.id}/learn/${lessonId}`
        : `/my-classes/${section.id}/learn`;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`${lesson?.title ?? course.name} · Learning`} />
            <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-5 p-4 sm:p-6">
                <header className="flex flex-wrap items-center justify-between gap-3">
                    <div className="min-w-0">
                        <Link href="/my-classes" className="inline-flex items-center gap-1 text-sm font-medium text-muted-foreground hover:text-foreground">
                            <ArrowLeft className="size-4" /> My classes
                        </Link>
                        <h1 className="mt-2 truncate text-2xl font-semibold tracking-tight">{course.name}</h1>
                        <p className="mt-1 text-sm text-muted-foreground">{section.term}{section.name ? ` · ${section.name}` : ''} · Self-paced course</p>
                    </div>
                    <div className="w-full rounded-xl border bg-card p-4 sm:w-64">
                        <div className="flex items-center justify-between text-sm">
                            <span className="font-medium">Course progress</span>
                            <span className="text-muted-foreground">{progressPercent}%</span>
                        </div>
                        <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
                            <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${progressPercent}%` }} />
                        </div>
                        <p className="mt-1.5 text-xs text-muted-foreground">{completedLessons} of {totalLessons} lessons complete</p>
                    </div>
                </header>

                <div className="grid min-h-[65vh] gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
                    <main className="min-w-0 space-y-4">
                        {lesson ? (
                            <>
                                <article className="overflow-hidden rounded-2xl border bg-card shadow-sm">
                                    <div className="p-5 sm:p-7">
                                        <div className="flex flex-wrap items-start justify-between gap-4">
                                            <div>
                                                <p className="text-xs font-semibold tracking-widest text-primary uppercase">{lesson.lessonType} lesson</p>
                                                <h2 className="mt-2 text-xl font-semibold tracking-tight sm:text-2xl">{lesson.title}</h2>
                                                {lesson.durationMinutes && (
                                                    <p className="mt-2 inline-flex items-center gap-1.5 text-sm text-muted-foreground">
                                                        <Clock3 className="size-4" /> About {lesson.durationMinutes} minutes
                                                    </p>
                                                )}
                                            </div>
                                            <button
                                                type="button"
                                                onClick={toggleCompletion}
                                                className={`inline-flex h-10 shrink-0 items-center gap-2 rounded-lg px-4 text-sm font-medium transition ${
                                                    lesson.completed
                                                        ? 'border bg-background text-foreground hover:bg-muted'
                                                        : 'bg-primary text-primary-foreground hover:bg-primary/90'
                                                }`}
                                            >
                                                {lesson.completed ? <CheckCircle2 className="size-4" /> : <Check className="size-4" />}
                                                {lesson.completed ? 'Completed' : 'Mark complete'}
                                            </button>
                                        </div>

                                        <div className="mt-6">
                                            {lesson.lessonType === 'video' && lesson.contentUrl && (
                                                <VideoContent url={lesson.contentUrl} />
                                            )}
                                            {lesson.lessonType === 'reading' && (
                                                <div className="rounded-xl border bg-muted/20 p-5 sm:p-7">
                                                    <div className="mb-4 flex items-center gap-2 text-sm font-medium text-muted-foreground">
                                                        <FileText className="size-4" /> Reading
                                                    </div>
                                                    <div className="whitespace-pre-wrap text-sm leading-7">{lesson.content}</div>
                                                </div>
                                            )}
                                            {(lesson.lessonType === 'file' || lesson.lessonType === 'link') && lesson.contentUrl && (
                                                <div className="flex flex-col items-start gap-4 rounded-xl border bg-muted/20 p-6 sm:flex-row sm:items-center">
                                                    <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                                                        {lesson.lessonType === 'file' ? <BookOpen className="size-6" /> : <Link2 className="size-6" />}
                                                    </span>
                                                    <div className="min-w-0 flex-1">
                                                        <h3 className="font-medium">{lesson.lessonType === 'file' ? 'Lesson resource' : 'External learning resource'}</h3>
                                                        <p className="mt-1 break-all text-sm text-muted-foreground">{lesson.contentUrl}</p>
                                                    </div>
                                                    <a href={lesson.contentUrl} target="_blank" rel="noreferrer" className="inline-flex h-9 shrink-0 items-center gap-2 rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground hover:bg-primary/90">
                                                        Open resource <ExternalLink className="size-4" />
                                                    </a>
                                                </div>
                                            )}
                                            {lesson.lessonType === 'video' && lesson.contentUrl && (
                                                <a href={lesson.contentUrl} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-primary">
                                                    Open video in a new tab <ExternalLink className="size-3.5" />
                                                </a>
                                            )}
                                        </div>
                                    </div>
                                    <footer className="flex items-center justify-between gap-3 border-t bg-muted/20 px-5 py-4 sm:px-7">
                                        {previousLesson ? (
                                            <Link href={lessonHref(previousLesson.id)} className="inline-flex min-w-0 items-center gap-2 text-sm font-medium hover:text-primary">
                                                <ArrowLeft className="size-4 shrink-0" />
                                                <span className="truncate">Previous: {previousLesson.title}</span>
                                            </Link>
                                        ) : <span />}
                                        {nextLesson && (
                                            <Link href={lessonHref(nextLesson.id)} className="inline-flex min-w-0 items-center gap-2 text-sm font-medium text-primary hover:underline">
                                                <span className="truncate">Next: {nextLesson.title}</span>
                                                <ArrowRight className="size-4 shrink-0" />
                                            </Link>
                                        )}
                                    </footer>
                                </article>
                            </>
                        ) : (
                            <section className="flex h-full min-h-72 flex-col items-center justify-center rounded-2xl border border-dashed bg-card p-8 text-center">
                                <BookOpen className="size-9 text-muted-foreground" />
                                <h2 className="mt-3 font-semibold">Course content is being prepared</h2>
                                <p className="mt-1 max-w-md text-sm text-muted-foreground">Your instructor has not published any lessons for this course yet. Check back soon.</p>
                            </section>
                        )}
                    </main>

                    <aside className="overflow-hidden rounded-2xl border bg-card shadow-sm">
                        <div className="border-b p-5">
                            <p className="text-xs font-semibold tracking-widest text-primary uppercase">Course outline</p>
                            <h2 className="mt-1 font-semibold">Modules &amp; lessons</h2>
                        </div>
                        {modules.length > 0 ? (
                            <div className="max-h-[calc(65vh-72px)] overflow-y-auto">
                                {modules.map((module, moduleIndex) => (
                                    <section key={module.id} className="border-b last:border-b-0">
                                        <h3 className="bg-muted/30 px-4 py-3 text-xs font-semibold tracking-wide text-muted-foreground">
                                            MODULE {moduleIndex + 1} <span className="ml-1 text-foreground">{module.title}</span>
                                        </h3>
                                        {module.lessons.map((item) => {
                                            const Icon = icons[item.lessonType];
                                            const isSelected = lesson?.id === item.id;
                                            return (
                                                <Link
                                                    key={item.id}
                                                    href={lessonHref(item.id)}
                                                    aria-current={isSelected ? 'page' : undefined}
                                                    className={`flex items-start gap-3 px-4 py-3 text-sm transition hover:bg-muted/40 ${
                                                        isSelected ? 'bg-primary/5 text-primary' : 'text-foreground'
                                                    }`}
                                                >
                                                    <span className="mt-0.5 shrink-0">
                                                        {item.completed ? <CheckCircle2 className="size-4 text-emerald-600" /> : <Icon className="size-4 text-muted-foreground" />}
                                                    </span>
                                                    <span className="min-w-0 flex-1">
                                                        <span className="block leading-5">{item.title}</span>
                                                        {item.durationMinutes && <span className="mt-1 block text-xs text-muted-foreground">{item.durationMinutes} min</span>}
                                                    </span>
                                                </Link>
                                            );
                                        })}
                                    </section>
                                ))}
                            </div>
                        ) : (
                            <p className="p-5 text-sm text-muted-foreground">The course outline will appear here when lessons are published.</p>
                        )}
                    </aside>
                </div>
            </div>
        </AppLayout>
    );
}
