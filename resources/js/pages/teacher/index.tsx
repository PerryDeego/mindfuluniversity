import { Head, router,Link, useForm } from '@inertiajs/react';
import { Pencil, Plus, Eye, Trash2, X } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import Swal from 'sweetalert2';
import 'sweetalert2/dist/sweetalert2.min.css';
import AppLayout from '@/layouts/app-layout';
import { destroy, index, show, store, update } from '@/routes/teachers';
import type { BreadcrumbItem } from '@/types';

interface Teacher {
    teacher_id: number;
    tenant_id: number;
    first_name: string;
    last_name: string;
    subject: string;
    user_id: number | null;
    user?: { id: number; name: string; email: string } | null;
}

interface PortalUser {
    id: number;
    name: string;
    email: string;
}

interface TeacherFormData {
    first_name: string;
    last_name: string;
    subject: string;
    user_id: string;
}

interface Props {
    teachers: Teacher[];
    users: PortalUser[];
}

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Teachers',
        href: index.url(),
    },
];

export default function TeachersIndex({ teachers, users }: Props) {
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [editingTeacher, setEditingTeacher] = useState<Teacher | null>(null);

    const createForm = useForm<TeacherFormData>({
        first_name: '',
        last_name: '',
        subject: '',
        user_id: '',
    });

    const editForm = useForm<TeacherFormData>({
        first_name: '',
        last_name: '',
        subject: '',
        user_id: '',
    });

    const closeCreateModal = () => {
        if (createForm.processing) {
            return;
        }

        createForm.reset();
        createForm.clearErrors();
        setIsCreateOpen(false);
    };

    const handleCreate = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        createForm.post(store.url(), {
            onSuccess: () => {
                createForm.reset();
                setIsCreateOpen(false);
            },
        });
    };

    const openEditModal = (teacher: Teacher) => {
        setEditingTeacher(teacher);
        editForm.setData({
            first_name: teacher.first_name,
            last_name: teacher.last_name,
            subject: teacher.subject,
            user_id: teacher.user_id ? String(teacher.user_id) : '',
        });
        editForm.clearErrors();
    };

    const closeEditModal = () => {
        if (editForm.processing) {
            return;
        }

        editForm.reset();
        editForm.clearErrors();
        setEditingTeacher(null);
    };

    const handleUpdate = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (!editingTeacher) {
            return;
        }

        editForm.put(update.url(editingTeacher.teacher_id), {
            onSuccess: () => {
                editForm.reset();
                setEditingTeacher(null);
            },
        });
    };

    const handleDelete = async (teacher: Teacher) => {
        const result = await Swal.fire({
            title: 'Delete this teacher?',
            text: `${teacher.first_name} ${teacher.last_name} will no longer be available for new course assignments.`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Delete teacher',
            cancelButtonText: 'Keep teacher',
            reverseButtons: true,
            buttonsStyling: false,
            customClass: {
                popup: 'rounded-2xl border border-slate-200 bg-white text-slate-950 shadow-2xl dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100',
                title: 'text-xl font-semibold text-slate-950 dark:text-slate-100',
                htmlContainer: 'text-sm leading-6 text-slate-600 dark:text-slate-300',
                actions: 'gap-2',
                confirmButton: 'rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700',
                cancelButton: 'rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-900 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:hover:bg-slate-800',
            },
        });

        if (!result.isConfirmed) {
            return;
        }

        router.delete(destroy.url(teacher.teacher_id), {
            onSuccess: () => {
                void Swal.fire({ toast: true, position: 'top-end', icon: 'success', title: 'Teacher deleted', showConfirmButton: false, timer: 2200 });
            },
            onError: (errors) => {
                void Swal.fire({ title: 'Unable to delete teacher', text: Object.values(errors).join(' ') || 'This teacher may still be assigned to a course.', icon: 'error' });
            },
        });
    };

    const renderFields = (
        form: typeof createForm,
        prefix: 'create' | 'edit',
    ) => (
        <>
            <div className="grid gap-2">
                <label
                    htmlFor={`${prefix}-first-name`}
                    className="text-sm font-medium"
                >
                    First name
                </label>
                <input
                    id={`${prefix}-first-name`}
                    type="text"
                    autoComplete="given-name"
                    value={form.data.first_name}
                    onChange={(event) =>
                        form.setData('first_name', event.target.value)
                    }
                    className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                    maxLength={50}
                    required
                />
                {form.errors.first_name && (
                    <p className="text-sm text-destructive">
                        {form.errors.first_name}
                    </p>
                )}
            </div>

            <div className="grid gap-2">
                <label
                    htmlFor={`${prefix}-last-name`}
                    className="text-sm font-medium"
                >
                    Last name
                </label>
                <input
                    id={`${prefix}-last-name`}
                    type="text"
                    autoComplete="family-name"
                    value={form.data.last_name}
                    onChange={(event) =>
                        form.setData('last_name', event.target.value)
                    }
                    className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                    maxLength={50}
                    required
                />
                {form.errors.last_name && (
                    <p className="text-sm text-destructive">
                        {form.errors.last_name}
                    </p>
                )}
            </div>

            <div className="grid gap-2">
                <label
                    htmlFor={`${prefix}-subject`}
                    className="text-sm font-medium"
                >
                    Subject
                </label>
                <input
                    id={`${prefix}-subject`}
                    type="text"
                    value={form.data.subject}
                    onChange={(event) =>
                        form.setData('subject', event.target.value)
                    }
                    className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                    maxLength={100}
                    required
                />
                {form.errors.subject && (
                    <p className="text-sm text-destructive">
                        {form.errors.subject}
                    </p>
                )}
            </div>

            <div className="grid gap-2">
                <label htmlFor={`${prefix}-user`} className="text-sm font-medium">
                    Portal account <span className="text-muted-foreground">(optional)</span>
                </label>
                <select
                    id={`${prefix}-user`}
                    value={form.data.user_id}
                    onChange={(event) => form.setData('user_id', event.target.value)}
                    className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                >
                    <option value="">No linked account</option>
                    {users.map((user) => {
                        const linkedTeacher = teachers.find((item) => item.user_id === user.id);
                        const disabled = linkedTeacher !== undefined &&
                            linkedTeacher.teacher_id !== editingTeacher?.teacher_id;

                        return (
                            <option key={user.id} value={user.id} disabled={disabled}>
                                {user.name} · {user.email}{disabled ? ' (already linked)' : ''}
                            </option>
                        );
                    })}
                </select>
                {form.errors.user_id && (
                    <p className="text-sm text-destructive">{form.errors.user_id}</p>
                )}
                <p className="text-xs text-muted-foreground">
                    Link a school account here, then assign the Teacher role in Users &amp; Roles to grant instructor access.
                </p>
            </div>
        </>
    );

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Teachers" />

            <div className="flex flex-1 flex-col gap-6 p-6">
                <div className="flex items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight">
                            Teachers
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            Manage instructors and their assigned subjects.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={() => setIsCreateOpen(true)}
                        className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow hover:bg-primary/90"
                    >
                        <Plus className="size-4" />
                        Add teacher
                    </button>
                </div>

                <div className="overflow-hidden rounded-xl border bg-card shadow-sm">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="border-b bg-muted/50 text-muted-foreground">
                                <tr>
                                    <th className="px-4 py-3 font-medium">
                                        First name
                                    </th>
                                    <th className="px-4 py-3 font-medium">
                                        Last name
                                    </th>
                                    <th className="px-4 py-3 font-medium">
                                        Subject
                                    </th>
                                    <th className="px-4 py-3 font-medium">
                                        Portal account
                                    </th>
                                    <th className="px-4 py-3 text-right font-medium">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {teachers.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={5}
                                            className="px-4 py-8 text-center text-muted-foreground"
                                        >
                                            No teachers found. Click “Add
                                            teacher” to create one.
                                        </td>
                                    </tr>
                                ) : (
                                    teachers.map((teacher) => (
                                        <tr
                                            key={teacher.teacher_id}
                                            className="hover:bg-muted/30"
                                        >
                                            <td className="px-4 py-3 font-medium">
                                                {teacher.first_name}
                                            </td>
                                            <td className="px-4 py-3">
                                                {teacher.last_name}
                                            </td>
                                            <td className="px-4 py-3">
                                                {teacher.subject}
                                            </td>
                                            <td className="px-4 py-3">
                                                {teacher.user ? (
                                                    <span>
                                                        {teacher.user.name}
                                                        <span className="block text-xs text-muted-foreground">{teacher.user.email}</span>
                                                    </span>
                                                ) : (
                                                    <span className="text-muted-foreground">Not linked</span>
                                                )}
                                            </td>
                                           <td className="px-4 py-3 text-right">
                                                <div className="inline-flex items-center gap-2">
                                                    <Link
                                                        href={show.url(teacher.teacher_id)}
                                                        className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
                                                        aria-label={`View ${teacher.first_name} ${teacher.last_name}`}
                                                    >
                                                        <Eye className="size-4" />
                                                    </Link>
                                                    <button
                                                        type="button"
                                                        onClick={() => openEditModal(teacher)}
                                                        className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
                                                        aria-label={`Edit ${teacher.first_name} ${teacher.last_name}`}
                                                    >
                                                        <Pencil className="size-4" />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleDelete(teacher)}
                                                        className="rounded-md p-1.5 text-destructive hover:bg-destructive/10"
                                                        aria-label={`Delete ${teacher.first_name} ${teacher.last_name}`}
                                                    >
                                                        <Trash2 className="size-4" />
                                                    </button>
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

            {isCreateOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <section
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="create-teacher-title"
                        className="w-full max-w-md rounded-xl border bg-background p-6 shadow-lg"
                    >
                        <div className="flex items-center justify-between">
                            <h2
                                id="create-teacher-title"
                                className="text-lg font-semibold"
                            >
                                Add teacher
                            </h2>
                            <button
                                type="button"
                                onClick={closeCreateModal}
                                disabled={createForm.processing}
                                className="rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-50"
                                aria-label="Close"
                            >
                                <X className="size-4" />
                            </button>
                        </div>
                        <form onSubmit={handleCreate} className="mt-4 space-y-4">
                            {renderFields(createForm, 'create')}
                            <div className="flex justify-end gap-2">
                                <button
                                    type="button"
                                    onClick={closeCreateModal}
                                    disabled={createForm.processing}
                                    className="rounded-md border px-4 py-2 text-sm font-medium hover:bg-muted disabled:opacity-50"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={createForm.processing}
                                    className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
                                >
                                    {createForm.processing
                                        ? 'Saving...'
                                        : 'Add teacher'}
                                </button>
                            </div>
                        </form>
                    </section>
                </div>
            )}

            {editingTeacher && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <section
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="edit-teacher-title"
                        className="w-full max-w-md rounded-xl border bg-background p-6 shadow-lg"
                    >
                        <div className="flex items-center justify-between">
                            <h2
                                id="edit-teacher-title"
                                className="text-lg font-semibold"
                            >
                                Edit teacher
                            </h2>
                            <button
                                type="button"
                                onClick={closeEditModal}
                                disabled={editForm.processing}
                                className="rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-50"
                                aria-label="Close"
                            >
                                <X className="size-4" />
                            </button>
                        </div>
                        <form onSubmit={handleUpdate} className="mt-4 space-y-4">
                            {renderFields(editForm, 'edit')}
                            <div className="flex justify-end gap-2">
                                <button
                                    type="button"
                                    onClick={closeEditModal}
                                    disabled={editForm.processing}
                                    className="rounded-md border px-4 py-2 text-sm font-medium hover:bg-muted disabled:opacity-50"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={editForm.processing}
                                    className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
                                >
                                    {editForm.processing
                                        ? 'Saving...'
                                        : 'Save changes'}
                                </button>
                            </div>
                        </form>
                    </section>
                </div>
            )}
        </AppLayout>
    );
}
