import { Head, Link, router, useForm } from '@inertiajs/react';
import { ArrowLeft, BookOpen, FileText, Link2, Pencil, PlaySquare, Plus, Trash2, Video } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import Swal from 'sweetalert2';
import 'sweetalert2/dist/sweetalert2.min.css';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';

type LessonType = 'video' | 'reading' | 'file' | 'link';

interface Lesson {
    id: number;
    title: string;
    lessonType: LessonType;
    contentUrl: string | null;
    content: string | null;
    durationMinutes: number | null;
    position: number;
}

interface CourseModule {
    id: number;
    title: string;
    description: string | null;
    position: number;
    lessons: Lesson[];
}

interface Props {
    course: { id: number; name: string };
    modules: CourseModule[];
}

interface ModuleForm {
    title: string;
    description: string;
    position: number;
}

interface LessonForm {
    title: string;
    lesson_type: LessonType;
    content_url: string;
    content: string;
    duration_minutes: number | null;
    position: number;
}

const initialLessonForm = (position = 1): LessonForm => ({
    title: '',
    lesson_type: 'video',
    content_url: '',
    content: '',
    duration_minutes: null,
    position,
});

const lessonIcons: Record<LessonType, typeof Video> = {
    video: Video,
    reading: FileText,
    file: BookOpen,
    link: Link2,
};

const toast = (title: string) => {
    void Swal.fire({
        toast: true,
        position: 'top-end',
        icon: 'success',
        title,
        showConfirmButton: false,
        timer: 2200,
        timerProgressBar: true,
    });
};

export default function CourseModulesIndex({ course, modules }: Props) {
    const [editingModule, setEditingModule] = useState<CourseModule | null>(null);
    const [lessonDialogOpen, setLessonDialogOpen] = useState(false);
    const [editingLesson, setEditingLesson] = useState<Lesson | null>(null);
    const [activeModule, setActiveModule] = useState<CourseModule | null>(null);
    const moduleForm = useForm<ModuleForm>({
        title: '',
        description: '',
        position: modules.length + 1,
    });
    const lessonForm = useForm<LessonForm>(initialLessonForm());

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Courses', href: '/courses' },
        { title: course.name, href: `/courses/${course.id}` },
        { title: 'Course content', href: `/courses/${course.id}/modules` },
    ];

    const openCreateModule = () => {
        setEditingModule(null);
        moduleForm.setData({ title: '', description: '', position: modules.length + 1 });
        moduleForm.clearErrors();
    };

    const openEditModule = (module: CourseModule) => {
        setEditingModule(module);
        moduleForm.setData({
            title: module.title,
            description: module.description ?? '',
            position: module.position,
        });
        moduleForm.clearErrors();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const saveModule = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const options = {
            preserveScroll: true,
            onSuccess: () => {
                moduleForm.reset();
                setEditingModule(null);
                toast(editingModule ? 'Module updated' : 'Module created');
            },
        };

        if (editingModule) {
            moduleForm.put(`/course-modules/${editingModule.id}`, options);
        } else {
            moduleForm.post(`/courses/${course.id}/modules`, options);
        }
    };

    const openLessonDialog = (module: CourseModule, lesson?: Lesson) => {
        setActiveModule(module);
        setEditingLesson(lesson ?? null);
        lessonForm.setData(lesson ? {
            title: lesson.title,
            lesson_type: lesson.lessonType,
            content_url: lesson.contentUrl ?? '',
            content: lesson.content ?? '',
            duration_minutes: lesson.durationMinutes,
            position: lesson.position,
        } : initialLessonForm(module.lessons.length + 1));
        lessonForm.clearErrors();
        setLessonDialogOpen(true);
    };

    const saveLesson = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!activeModule) return;

        const options = {
            preserveScroll: true,
            onSuccess: () => {
                setLessonDialogOpen(false);
                setEditingLesson(null);
                setActiveModule(null);
                lessonForm.reset();
                toast(editingLesson ? 'Lesson updated' : 'Lesson created');
            },
        };

        if (editingLesson) {
            lessonForm.put(`/lessons/${editingLesson.id}`, options);
        } else {
            lessonForm.post(`/course-modules/${activeModule.id}/lessons`, options);
        }
    };

    const confirmDelete = async (kind: 'module' | 'lesson', item: CourseModule | Lesson) => {
        const result = await Swal.fire({
            title: `Delete ${kind}?`,
            text: kind === 'module'
                ? 'Modules with learner progress cannot be deleted.'
                : 'Lessons with learner progress cannot be deleted.',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: `Delete ${kind}`,
            cancelButtonText: 'Cancel',
            reverseButtons: true,
            buttonsStyling: false,
            customClass: {
                popup: 'rounded-2xl border border-border bg-background text-foreground shadow-2xl',
                title: 'text-xl font-semibold text-foreground',
                htmlContainer: 'text-sm text-muted-foreground',
                actions: 'gap-2',
                confirmButton: 'rounded-md bg-destructive px-4 py-2 text-sm font-medium text-destructive-foreground',
                cancelButton: 'rounded-md border bg-background px-4 py-2 text-sm font-medium',
            },
        });
        if (!result.isConfirmed) return;

        const url = kind === 'module'
            ? `/course-modules/${item.id}`
            : `/lessons/${item.id}`;
        router.delete(url, {
            preserveScroll: true,
            onSuccess: () => toast(`${kind === 'module' ? 'Module' : 'Lesson'} deleted`),
            onError: (errors) => {
                void Swal.fire({
                    title: `Unable to delete ${kind}`,
                    text: Object.values(errors).join(' ') || 'Please try again.',
                    icon: 'error',
                });
            },
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`${course.name} · Course content`} />
            <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 p-4 sm:p-6">
                <header className="flex flex-wrap items-end justify-between gap-4">
                    <div className="flex items-start gap-3">
                        <span className="mt-1 flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                            <PlaySquare className="size-5" />
                        </span>
                        <div>
                            <p className="text-sm font-medium text-primary">Course authoring</p>
                            <h1 className="text-2xl font-semibold tracking-tight">{course.name}</h1>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Build a clear sequence of self-paced modules, lessons, and learning resources.
                            </p>
                        </div>
                    </div>
                    <Link href={`/courses/${course.id}`} className="inline-flex h-9 items-center gap-2 rounded-md border px-3 text-sm font-medium hover:bg-muted">
                        <ArrowLeft className="size-4" />
                        Back to course
                    </Link>
                </header>

                <section className="rounded-2xl border bg-card p-5 shadow-sm sm:p-6">
                    <div className="mb-4 flex items-center justify-between gap-3">
                        <div>
                            <h2 className="font-semibold">{editingModule ? 'Edit module' : 'Create a module'}</h2>
                            <p className="mt-1 text-sm text-muted-foreground">Use modules to group lessons into a logical learning path.</p>
                        </div>
                        {editingModule && (
                            <button type="button" onClick={openCreateModule} className="text-sm font-medium text-muted-foreground hover:text-foreground">
                                Cancel edit
                            </button>
                        )}
                    </div>
                    <form onSubmit={saveModule} className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_100px_auto] md:items-end">
                        <div className="grid gap-1.5">
                            <label htmlFor="module-title" className="text-sm font-medium">Module title</label>
                            <input id="module-title" value={moduleForm.data.title} onChange={(event) => moduleForm.setData('title', event.target.value)} maxLength={120} required className="h-10 rounded-md border bg-background px-3 text-sm" placeholder="e.g. Foundations" />
                            {moduleForm.errors.title && <p className="text-xs text-destructive">{moduleForm.errors.title}</p>}
                        </div>
                        <div className="grid gap-1.5">
                            <label htmlFor="module-description" className="text-sm font-medium">Short description</label>
                            <input id="module-description" value={moduleForm.data.description} onChange={(event) => moduleForm.setData('description', event.target.value)} className="h-10 rounded-md border bg-background px-3 text-sm" placeholder="What learners will cover" />
                            {moduleForm.errors.description && <p className="text-xs text-destructive">{moduleForm.errors.description}</p>}
                        </div>
                        <div className="grid gap-1.5">
                            <label htmlFor="module-position" className="text-sm font-medium">Order</label>
                            <input id="module-position" type="number" min={1} value={moduleForm.data.position} onChange={(event) => moduleForm.setData('position', Number(event.target.value))} required className="h-10 rounded-md border bg-background px-3 text-sm" />
                        </div>
                        <button type="submit" disabled={moduleForm.processing} className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50">
                            {editingModule ? <Pencil className="size-4" /> : <Plus className="size-4" />}
                            {moduleForm.processing ? 'Saving…' : editingModule ? 'Save module' : 'Add module'}
                        </button>
                    </form>
                </section>

                {modules.length === 0 ? (
                    <section className="rounded-2xl border border-dashed bg-card px-6 py-14 text-center">
                        <BookOpen className="mx-auto size-9 text-muted-foreground" />
                        <h2 className="mt-3 font-semibold">Start with your first module</h2>
                        <p className="mt-1 text-sm text-muted-foreground">Break the course into manageable topics, then add lessons and resources.</p>
                    </section>
                ) : (
                    <section className="space-y-4" aria-label="Course modules">
                        {modules.map((module) => (
                            <article key={module.id} className="overflow-hidden rounded-2xl border bg-card shadow-sm">
                                <header className="flex flex-wrap items-start justify-between gap-4 border-b bg-muted/20 p-5 sm:px-6">
                                    <div className="flex min-w-0 items-start gap-3">
                                        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-sm font-semibold text-primary">{module.position}</span>
                                        <div className="min-w-0">
                                            <h2 className="font-semibold">{module.title}</h2>
                                            {module.description && <p className="mt-1 text-sm text-muted-foreground">{module.description}</p>}
                                            <p className="mt-2 text-xs text-muted-foreground">{module.lessons.length} {module.lessons.length === 1 ? 'lesson' : 'lessons'}</p>
                                        </div>
                                    </div>
                                    <div className="flex shrink-0 items-center gap-1">
                                        <button type="button" onClick={() => openLessonDialog(module)} className="inline-flex h-9 items-center gap-1.5 rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground hover:bg-primary/90">
                                            <Plus className="size-4" /> Add lesson
                                        </button>
                                        <button type="button" onClick={() => openEditModule(module)} className="rounded-md p-2 text-muted-foreground hover:bg-muted hover:text-foreground" aria-label={`Edit ${module.title}`}>
                                            <Pencil className="size-4" />
                                        </button>
                                        <button type="button" onClick={() => void confirmDelete('module', module)} className="rounded-md p-2 text-destructive hover:bg-destructive/10" aria-label={`Delete ${module.title}`}>
                                            <Trash2 className="size-4" />
                                        </button>
                                    </div>
                                </header>
                                {module.lessons.length > 0 ? (
                                    <ol className="divide-y">
                                        {module.lessons.map((lesson) => {
                                            const Icon = lessonIcons[lesson.lessonType];
                                            return (
                                                <li key={lesson.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 sm:px-6">
                                                    <div className="flex min-w-0 items-center gap-3">
                                                        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground"><Icon className="size-4" /></span>
                                                        <div className="min-w-0">
                                                            <p className="truncate text-sm font-medium">{lesson.position}. {lesson.title}</p>
                                                            <p className="mt-0.5 text-xs capitalize text-muted-foreground">
                                                                {lesson.lessonType}{lesson.durationMinutes ? ` · ${lesson.durationMinutes} min` : ''}
                                                            </p>
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center gap-1">
                                                        <button type="button" onClick={() => openLessonDialog(module, lesson)} className="rounded-md p-2 text-muted-foreground hover:bg-muted hover:text-foreground" aria-label={`Edit ${lesson.title}`}>
                                                            <Pencil className="size-4" />
                                                        </button>
                                                        <button type="button" onClick={() => void confirmDelete('lesson', lesson)} className="rounded-md p-2 text-destructive hover:bg-destructive/10" aria-label={`Delete ${lesson.title}`}>
                                                            <Trash2 className="size-4" />
                                                        </button>
                                                    </div>
                                                </li>
                                            );
                                        })}
                                    </ol>
                                ) : (
                                    <p className="px-6 py-5 text-sm text-muted-foreground">No lessons in this module yet.</p>
                                )}
                            </article>
                        ))}
                    </section>
                )}
            </div>

            <Dialog open={lessonDialogOpen} onOpenChange={setLessonDialogOpen}>
                <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
                    <DialogHeader>
                        <DialogTitle>{editingLesson ? 'Edit lesson' : 'Add a lesson'}</DialogTitle>
                        <DialogDescription>
                            {activeModule ? `Add learning content to ${activeModule.title}.` : 'Add a lesson to this module.'}
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={saveLesson} className="space-y-4">
                        <div className="grid gap-1.5">
                            <label htmlFor="lesson-title" className="text-sm font-medium">Lesson title</label>
                            <input id="lesson-title" value={lessonForm.data.title} onChange={(event) => lessonForm.setData('title', event.target.value)} maxLength={160} required className="h-10 rounded-md border bg-background px-3 text-sm" />
                            {lessonForm.errors.title && <p className="text-xs text-destructive">{lessonForm.errors.title}</p>}
                        </div>
                        <div className="grid gap-4 sm:grid-cols-3">
                            <div className="grid gap-1.5 sm:col-span-1">
                                <label htmlFor="lesson-type" className="text-sm font-medium">Content type</label>
                                <select id="lesson-type" value={lessonForm.data.lesson_type} onChange={(event) => lessonForm.setData('lesson_type', event.target.value as LessonType)} className="h-10 rounded-md border bg-background px-3 text-sm">
                                    <option value="video">Video</option>
                                    <option value="reading">Reading</option>
                                    <option value="file">File / resource</option>
                                    <option value="link">External link</option>
                                </select>
                            </div>
                            <div className="grid gap-1.5 sm:col-span-1">
                                <label htmlFor="lesson-duration" className="text-sm font-medium">Duration (minutes)</label>
                                <input id="lesson-duration" type="number" min={1} value={lessonForm.data.duration_minutes ?? ''} onChange={(event) => lessonForm.setData('duration_minutes', event.target.value ? Number(event.target.value) : null)} className="h-10 rounded-md border bg-background px-3 text-sm" placeholder="Optional" />
                                {lessonForm.errors.duration_minutes && <p className="text-xs text-destructive">{lessonForm.errors.duration_minutes}</p>}
                            </div>
                            <div className="grid gap-1.5 sm:col-span-1">
                                <label htmlFor="lesson-position" className="text-sm font-medium">Order</label>
                                <input id="lesson-position" type="number" min={1} value={lessonForm.data.position} onChange={(event) => lessonForm.setData('position', Number(event.target.value))} required className="h-10 rounded-md border bg-background px-3 text-sm" />
                            </div>
                        </div>
                        {lessonForm.data.lesson_type !== 'reading' && (
                            <div className="grid gap-1.5">
                                <label htmlFor="lesson-url" className="text-sm font-medium">
                                    {lessonForm.data.lesson_type === 'video' ? 'Video URL' : lessonForm.data.lesson_type === 'file' ? 'File URL' : 'Destination URL'}
                                </label>
                                <input id="lesson-url" type="url" value={lessonForm.data.content_url} onChange={(event) => lessonForm.setData('content_url', event.target.value)} required maxLength={2048} className="h-10 rounded-md border bg-background px-3 text-sm" placeholder="https://" />
                                <p className="text-xs text-muted-foreground">Use a public link. YouTube videos are embedded in the player; other video links use the browser video player.</p>
                                {lessonForm.errors.content_url && <p className="text-xs text-destructive">{lessonForm.errors.content_url}</p>}
                            </div>
                        )}
                        {lessonForm.data.lesson_type === 'reading' && (
                            <div className="grid gap-1.5">
                                <label htmlFor="lesson-content" className="text-sm font-medium">Reading content</label>
                                <textarea id="lesson-content" value={lessonForm.data.content} onChange={(event) => lessonForm.setData('content', event.target.value)} required rows={8} className="rounded-md border bg-background px-3 py-2 text-sm" placeholder="Write the reading or lesson notes here…" />
                                {lessonForm.errors.content && <p className="text-xs text-destructive">{lessonForm.errors.content}</p>}
                            </div>
                        )}
                        <DialogFooter>
                            <button type="button" onClick={() => setLessonDialogOpen(false)} disabled={lessonForm.processing} className="h-9 rounded-md border px-4 text-sm font-medium hover:bg-muted">Cancel</button>
                            <button type="submit" disabled={lessonForm.processing} className="h-9 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50">
                                {lessonForm.processing ? 'Saving…' : editingLesson ? 'Save lesson' : 'Add lesson'}
                            </button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}
