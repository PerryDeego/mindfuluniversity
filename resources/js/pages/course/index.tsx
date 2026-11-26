import { Head, Link, useForm } from '@inertiajs/react';
import { AlertTriangle, BookOpen, Eye, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import AppLayout from '@/layouts/app-layout';
import { destroy, index, show, store, update } from '@/routes/courses';
import type { BreadcrumbItem } from '@/types';

interface Course {
    course_id: number;
    course_name: string;
    teacher_id: number;
    credit_hours: number;
    can_manage_content: boolean;
}

interface Teacher {
    teacher_id: number;
    first_name: string;
    last_name: string;
}

interface Props {
    courses: Course[];
    teachers: Teacher[];
    canCreateCourse: boolean;
    canUpdateCourse: boolean;
    canDeleteCourse: boolean;
}

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Courses',
        href: index.url(),
    },
];

export default function CoursesIndex({ courses, teachers, canCreateCourse, canUpdateCourse, canDeleteCourse }: Props) {
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [editingCourse, setEditingCourse] = useState<Course | null>(null);
    const [deletingCourse, setDeletingCourse] = useState<Course | null>(null);
    const [search, setSearch] = useState('');

    const filteredCourses = useMemo(() => {
        const query = search.trim().toLowerCase();
        if (!query) return courses;

        return courses.filter((course) =>
            course.course_name.toLowerCase().includes(query),
        );
    }, [courses, search]);

    const getTeacherName = (teacherId: number) => {
        const teacher = teachers.find((item) => item.teacher_id === teacherId);
        return teacher ? `${teacher.first_name} ${teacher.last_name}` : '—';
    };

    const createForm = useForm({
        course_name: '',
        teacher_id: '',
        credit_hours: '3',
    });

    const editForm = useForm({
        course_name: '',
        teacher_id: '',
        credit_hours: '3',
    });

    const deleteForm = useForm();

    const handleCreate = (event: React.FormEvent) => {
        event.preventDefault();

        createForm.post(store.url(), {
            onSuccess: () => {
                createForm.reset();
                createForm.clearErrors();
                setIsCreateOpen(false);
            },
        });
    };

    const openEditModal = (course: Course) => {
        setEditingCourse(course);
        editForm.setData({
            course_name: course.course_name,
            teacher_id: String(course.teacher_id),
            credit_hours: String(course.credit_hours),
        });
        editForm.clearErrors();
    };

    const handleUpdate = (event: React.FormEvent) => {
        event.preventDefault();
        if (!editingCourse) return;

        editForm.put(update.url(editingCourse.course_id), {
            onSuccess: () => {
                setEditingCourse(null);
                editForm.reset();
                editForm.clearErrors();
            },
        });
    };

    const handleConfirmDelete = () => {
        if (!deletingCourse) return;

        deleteForm.delete(destroy.url(deletingCourse.course_id), {
            preserveScroll: true,
            onSuccess: () => setDeletingCourse(null),
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Courses" />

            <div className="flex flex-1 flex-col gap-6 p-6">
                <div className="flex items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight">Courses</h1>
                        <p className="text-sm text-muted-foreground">
                            Manage your courses and assigned teachers.
                        </p>
                    </div>
                    {canCreateCourse && (
                        <button
                            type="button"
                            onClick={() => setIsCreateOpen(true)}
                            className="inline-flex shrink-0 items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow hover:bg-primary/90"
                        >
                            <Plus className="size-4" />
                            Add Course
                        </button>
                    )}
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                    <div className="flex items-center gap-3 rounded-xl border bg-card p-4 shadow-sm">
                        <div className="rounded-lg bg-primary/10 p-2.5 text-primary">
                            <BookOpen className="size-5" />
                        </div>
                        <div>
                            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                                Total courses
                            </p>
                            <p className="mt-0.5 text-2xl font-semibold">{courses.length}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3 rounded-xl border bg-card p-4 shadow-sm">
                        <div className="rounded-lg bg-primary/10 p-2.5 text-primary">
                            <Search className="size-5" />
                        </div>
                        <div>
                            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                                Matching courses
                            </p>
                            <p className="mt-0.5 text-2xl font-semibold">
                                {filteredCourses.length}
                            </p>
                        </div>
                    </div>
                </div>

                <div className="overflow-hidden rounded-xl border bg-card shadow-sm">
                    <div className="flex items-center justify-between gap-3 border-b p-3">
                        <div className="relative w-full max-w-sm">
                            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                            <input
                                type="search"
                                value={search}
                                onChange={(event) => setSearch(event.target.value)}
                                placeholder="Search courses"
                                aria-label="Search courses"
                                className="h-9 w-full rounded-md border bg-background pr-3 pl-9 text-sm outline-none ring-offset-background focus:ring-2 focus:ring-ring"
                            />
                        </div>
                        {search && (
                            <button
                                type="button"
                                onClick={() => setSearch('')}
                                className="text-sm text-muted-foreground hover:text-foreground"
                            >
                                Clear
                            </button>
                        )}
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[600px] text-left text-sm">
                            <thead className="border-b bg-muted/50 text-muted-foreground">
                                <tr>
                                    <th className="px-4 py-3 font-medium">Course</th>
                                    <th className="px-4 py-3 font-medium">Teacher</th>
                                    <th className="px-4 py-3 text-right font-medium">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {filteredCourses.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={3}
                                            className="px-4 py-8 text-center text-muted-foreground"
                                        >
                                            {search
                                                ? 'No courses match your search.'
                                                : teachers.length === 0
                                                  ? 'Add a teacher before creating a course.'
                                                  : canCreateCourse
                                                    ? 'No courses found. Click “Add Course” to create one.'
                                                    : 'No courses are available for this school yet.'}
                                        </td>
                                    </tr>
                                ) : (
                                    filteredCourses.map((course) => (
                                        <tr key={course.course_id} className="hover:bg-muted/30">
                                            <td className="px-4 py-3 font-medium">{course.course_name}</td>
                                            <td className="px-4 py-3 text-muted-foreground">
                                                {getTeacherName(course.teacher_id)}
                                            </td>
                                            <td className="px-4 py-3 text-right">
                                                <div className="inline-flex items-center gap-2">
                                                    <Link
                                                        href={show.url(course.course_id)}
                                                        className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
                                                        aria-label={`View ${course.course_name}`}
                                                    >
                                                        <Eye className="size-4" />
                                                    </Link>
                                                    {course.can_manage_content && (
                                                        <Link
                                                            href={`/courses/${course.course_id}/modules`}
                                                            className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
                                                            aria-label={`Manage content for ${course.course_name}`}
                                                        >
                                                            <BookOpen className="size-4" />
                                                        </Link>
                                                    )}
                                                    {canUpdateCourse && (
                                                        <button
                                                            type="button"
                                                            onClick={() => openEditModal(course)}
                                                            className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
                                                            aria-label={`Edit ${course.course_name}`}
                                                        >
                                                            <Pencil className="size-4" />
                                                        </button>
                                                    )}
                                                    {canDeleteCourse && (
                                                        <button
                                                            type="button"
                                                            onClick={() => setDeletingCourse(course)}
                                                            className="rounded-md p-1.5 text-destructive hover:bg-destructive/10"
                                                            aria-label={`Delete ${course.course_name}`}
                                                        >
                                                            <Trash2 className="size-4" />
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {canCreateCourse && isCreateOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="create-course-title"
                        className="w-full max-w-md rounded-xl border bg-background p-6 shadow-lg"
                    >
                        <h2 id="create-course-title" className="text-lg font-semibold">
                            Add Course
                        </h2>
                        <form onSubmit={handleCreate} className="mt-4 space-y-4">
                            <div>
                                <label htmlFor="create_course_credits" className="mb-1 block text-sm font-medium">Credit hours</label>
                                <input id="create_course_credits" type="number" min="0.01" max="30" step="0.01" value={createForm.data.credit_hours} onChange={(event) => createForm.setData('credit_hours', event.target.value)} required className="w-full rounded-md border bg-background px-3 py-2 text-sm" />
                                {createForm.errors.credit_hours && <p className="mt-1 text-xs text-destructive">{createForm.errors.credit_hours}</p>}
                            </div>
                            <div>
                                <label
                                    htmlFor="create_course_name"
                                    className="mb-1 block text-sm font-medium"
                                >
                                    Name
                                </label>
                                <input
                                    id="create_course_name"
                                    type="text"
                                    value={createForm.data.course_name}
                                    onChange={(event) =>
                                        createForm.setData('course_name', event.target.value)
                                    }
                                    className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                                    maxLength={100}
                                    required
                                />
                                {createForm.errors.course_name && (
                                    <p className="mt-1 text-xs text-destructive">
                                        {createForm.errors.course_name}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label
                                    htmlFor="create_course_teacher"
                                    className="mb-1 block text-sm font-medium"
                                >
                                    Teacher
                                </label>
                                <select
                                    id="create_course_teacher"
                                    value={createForm.data.teacher_id}
                                    onChange={(event) =>
                                        createForm.setData('teacher_id', event.target.value)
                                    }
                                    className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                                    required
                                >
                                    <option value="">Select a teacher</option>
                                    {teachers.map((teacher) => (
                                        <option key={teacher.teacher_id} value={teacher.teacher_id}>
                                            {teacher.first_name} {teacher.last_name}
                                        </option>
                                    ))}
                                </select>
                                {createForm.errors.teacher_id && (
                                    <p className="mt-1 text-xs text-destructive">
                                        {createForm.errors.teacher_id}
                                    </p>
                                )}
                            </div>

                            <div className="flex justify-end gap-2">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setIsCreateOpen(false);
                                        createForm.reset();
                                        createForm.clearErrors();
                                    }}
                                    className="rounded-md border px-4 py-2 text-sm"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={createForm.processing || teachers.length === 0}
                                    className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-50"
                                >
                                    {createForm.processing ? 'Saving…' : 'Create Course'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {canUpdateCourse && editingCourse && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="edit-course-title"
                        className="w-full max-w-md rounded-xl border bg-background p-6 shadow-lg"
                    >
                        <h2 id="edit-course-title" className="text-lg font-semibold">
                            Edit Course
                        </h2>
                        <form onSubmit={handleUpdate} className="mt-4 space-y-4">
                            <div>
                                <label
                                    htmlFor="edit_course_name"
                                    className="mb-1 block text-sm font-medium"
                                >
                                    Name
                                </label>
                                <input
                                    id="edit_course_name"
                                    type="text"
                                    value={editForm.data.course_name}
                                    onChange={(event) =>
                                        editForm.setData('course_name', event.target.value)
                                    }
                                    className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                                    maxLength={100}
                                    required
                                />
                                {editForm.errors.course_name && (
                                    <p className="mt-1 text-xs text-destructive">
                                        {editForm.errors.course_name}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label htmlFor="edit_course_credits" className="mb-1 block text-sm font-medium">Credit hours</label>
                                <input id="edit_course_credits" type="number" min="0.01" max="30" step="0.01" value={editForm.data.credit_hours} onChange={(event) => editForm.setData('credit_hours', event.target.value)} required className="w-full rounded-md border bg-background px-3 py-2 text-sm" />
                                {editForm.errors.credit_hours && <p className="mt-1 text-xs text-destructive">{editForm.errors.credit_hours}</p>}
                            </div>

                            <div>
                                <label
                                    htmlFor="edit_course_teacher"
                                    className="mb-1 block text-sm font-medium"
                                >
                                    Teacher
                                </label>
                                <select
                                    id="edit_course_teacher"
                                    value={editForm.data.teacher_id}
                                    onChange={(event) =>
                                        editForm.setData('teacher_id', event.target.value)
                                    }
                                    className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                                    required
                                >
                                    <option value="">Select a teacher</option>
                                    {teachers.map((teacher) => (
                                        <option key={teacher.teacher_id} value={teacher.teacher_id}>
                                            {teacher.first_name} {teacher.last_name}
                                        </option>
                                    ))}
                                </select>
                                {editForm.errors.teacher_id && (
                                    <p className="mt-1 text-xs text-destructive">
                                        {editForm.errors.teacher_id}
                                    </p>
                                )}
                            </div>

                            <div className="flex justify-end gap-2">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setEditingCourse(null);
                                        editForm.reset();
                                        editForm.clearErrors();
                                    }}
                                    className="rounded-md border px-4 py-2 text-sm"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={editForm.processing}
                                    className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-50"
                                >
                                    {editForm.processing ? 'Saving…' : 'Save Changes'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {canDeleteCourse && deletingCourse && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div
                        role="alertdialog"
                        aria-modal="true"
                        aria-labelledby="delete-course-title"
                        className="w-full max-w-md rounded-xl border bg-card p-6 text-foreground shadow-lg"
                    >
                        <div className="flex items-start gap-3">
                            <AlertTriangle className="mt-0.5 size-5 shrink-0 text-destructive" />
                            <div>
                                <h2 id="delete-course-title" className="text-lg font-semibold text-foreground">
                                    Delete Course
                                </h2>
                                <p className="mt-2 text-sm text-muted-foreground">
                                    Are you sure you want to delete{' '}
                                    <span className="font-semibold text-gold">
                                        {deletingCourse.course_name}
                                    </span>
                                    ? This action cannot be undone.
                                </p>
                            </div>
                        </div>

                        <div className="mt-6 flex justify-end gap-2">
                            <button
                                type="button"
                                onClick={() => setDeletingCourse(null)}
                                disabled={deleteForm.processing}
                                className="rounded-md border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-muted disabled:opacity-50"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={handleConfirmDelete}
                                disabled={deleteForm.processing}
                                className="rounded-md bg-crimson px-4 py-2 text-sm font-medium text-white hover:bg-crimson/90 disabled:opacity-50"
                            >
                                {deleteForm.processing ? 'Deleting…' : 'Delete Course'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </AppLayout>
    );
}