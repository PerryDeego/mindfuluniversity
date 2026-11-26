import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { AlertTriangle, ClipboardList, Eye, GraduationCap, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import AppLayout from '@/layouts/app-layout';
import { destroy, index, show, store, update } from '@/routes/students';
import type { BreadcrumbItem } from '@/types';

interface Student {
    id?: number;
    student_id?: number;
    tenant_id: number;
    first_name: string;
    last_name: string;
    grade: string;
    user_id: number | null;
    user?: { id: number; name: string; email: string } | null;
}

interface StudentAccount {
    id: number;
    name: string;
    email: string;
}

interface Props {
    students: Student[];
    users: StudentAccount[];
}

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Students',
        href: index.url(),
    },
];

export default function StudentsIndex({ students, users }: Props) {
    const permissions = usePage().props.auth.permissions ?? [];
    const canCreate = permissions.includes('students.create');
    const canUpdate = permissions.includes('students.update');
    const canDelete = permissions.includes('students.delete');
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [editingStudent, setEditingStudent] = useState<Student | null>(null);
    const [deletingStudent, setDeletingStudent] = useState<Student | null>(null);
    const [search, setSearch] = useState('');

    const filteredStudents = useMemo(() => {
        const query = search.trim().toLowerCase();
        if (!query) return students;

        return students.filter((student) =>
            `${student.first_name} ${student.last_name} ${student.grade}`
                .toLowerCase()
                .includes(query),
        );
    }, [search, students]);

    const createForm = useForm({
        first_name: '',
        last_name: '',
        grade: '',
        user_id: '',
    });

    const editForm = useForm({
        first_name: '',
        last_name: '',
        grade: '',
        user_id: '',
    });

    const deleteForm = useForm();

    const getStudentId = (student: Student) => student.student_id ?? student.id!;

    const handleCreate = (e: React.FormEvent) => {
        e.preventDefault();
        createForm.post(store.url(), {
            onSuccess: () => {
                createForm.reset();
                setIsCreateOpen(false);
            },
        });
    };

    const openEditModal = (student: Student) => {
        setEditingStudent(student);
        editForm.setData({
            first_name: student.first_name,
            last_name: student.last_name,
            grade: student.grade,
            user_id: student.user_id ? String(student.user_id) : '',
        });
        editForm.clearErrors();
    };

    const handleUpdate = (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingStudent) return;

        editForm.put(update.url(getStudentId(editingStudent)), {
            onSuccess: () => setEditingStudent(null),
        });
    };

    const handleConfirmDelete = () => {
        if (!deletingStudent) return;

        deleteForm.delete(destroy.url(getStudentId(deletingStudent)), {
            preserveScroll: true,
            onSuccess: () => setDeletingStudent(null),
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Students" />

            <div className="flex flex-1 flex-col gap-6 p-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight">Students</h1>
                        <p className="text-sm text-muted-foreground">
                            Manage enrolled students and their grade levels.
                        </p>
                    </div>
                    {canCreate && (
                        <button
                            type="button"
                            onClick={() => setIsCreateOpen(true)}
                            className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow hover:bg-primary/90"
                        >
                            <Plus className="size-4" />
                            Add Student
                        </button>
                    )}
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                    <div className="flex items-center gap-3 rounded-xl border bg-card p-4 shadow-sm">
                        <div className="rounded-lg bg-primary/10 p-2.5 text-primary">
                            <GraduationCap className="size-5" />
                        </div>
                        <div>
                            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                                Total students
                            </p>
                            <p className="mt-0.5 text-2xl font-semibold">{students.length}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3 rounded-xl border bg-card p-4 shadow-sm">
                        <div className="rounded-lg bg-primary/10 p-2.5 text-primary">
                            <Search className="size-5" />
                        </div>
                        <div>
                            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                                Showing
                            </p>
                            <p className="mt-0.5 text-2xl font-semibold">{filteredStudents.length}</p>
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
                                placeholder="Search by name or grade"
                                aria-label="Search students"
                                className="h-9 w-full rounded-md border bg-background pr-3 pl-9 text-sm outline-none ring-offset-background focus:ring-2 focus:ring-ring"
                            />
                        </div>
                        {search && (
                            <button type="button" onClick={() => setSearch('')} className="text-sm text-muted-foreground hover:text-foreground">
                                Clear
                            </button>
                        )}
                    </div>
                    <div className="overflow-x-auto">
                    <table className="w-full min-w-[560px] text-left text-sm">
                        <thead className="border-b bg-muted/50 text-muted-foreground">
                            <tr>
                                <th className="px-4 py-3 font-medium">First Name</th>
                                <th className="px-4 py-3 font-medium">Last Name</th>
                                <th className="px-4 py-3 font-medium">Grade</th>
                                <th className="px-4 py-3 font-medium">Portal account</th>
                                <th className="px-4 py-3 text-right font-medium">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y">
                            {filteredStudents.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={5}
                                        className="px-4 py-8 text-center text-muted-foreground"
                                    >
                                        {search
                                            ? 'No students match your search.'
                                            : 'No students found. Click “Add Student” to create one.'}
                                    </td>
                                </tr>
                            ) : (
                                filteredStudents.map((student) => (
                                    <tr
                                        key={getStudentId(student)}
                                        className="hover:bg-muted/30"
                                    >
                                        <td className="px-4 py-3 font-medium">
                                            {student.first_name}
                                        </td>
                                        <td className="px-4 py-3">{student.last_name}</td>
                                        <td className="px-4 py-3">{student.grade}</td>
                                        <td className="px-4 py-3">
                                            {student.user ? (
                                                <span title={student.user.email}>{student.user.name}</span>
                                            ) : (
                                                <span className="text-muted-foreground">Not linked</span>
                                            )}
                                        </td>
                                        <td className="px-4 py-3 text-right">
                                            <div className="inline-flex items-center gap-2">
                                                <Link
                                                    href={show.url(getStudentId(student))}
                                                    className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
                                                    aria-label={`View ${student.first_name} ${student.last_name}`}
                                                    title="Student details"
                                                >
                                                    <Eye className="size-4" />
                                                </Link>
                                                {permissions.includes('grades.view') && (
                                                    <Link
                                                        href={`/students/${getStudentId(student)}/progress`}
                                                        className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
                                                        aria-label={`Academic progress for ${student.first_name} ${student.last_name}`}
                                                        title="Academic progress"
                                                    >
                                                        <GraduationCap className="size-4" />
                                                    </Link>
                                                )}
                                                {permissions.includes('assignments.view') && (
                                                    <Link
                                                        href={`/students/${getStudentId(student)}/coursework`}
                                                        className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
                                                        aria-label={`Coursework for ${student.first_name} ${student.last_name}`}
                                                        title="Coursework"
                                                    >
                                                        <ClipboardList className="size-4" />
                                                    </Link>
                                                )}
                                                {canUpdate && (
                                                    <button
                                                        type="button"
                                                        onClick={() => openEditModal(student)}
                                                        className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
                                                        aria-label={`Edit ${student.first_name} ${student.last_name}`}
                                                        title="Edit"
                                                    >
                                                        <Pencil className="size-4" />
                                                    </button>
                                                )}
                                                {canDelete && (
                                                    <button
                                                        type="button"
                                                        onClick={() => setDeletingStudent(student)}
                                                        className="rounded-md p-1.5 text-destructive hover:bg-destructive/10"
                                                        aria-label={`Delete ${student.first_name} ${student.last_name}`}
                                                        title="Delete"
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

            {isCreateOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="w-full max-w-md rounded-xl border bg-background p-6 shadow-lg">
                        <h2 className="text-lg font-semibold">Add Student</h2>
                        <form onSubmit={handleCreate} className="mt-4 space-y-4">
                            <div>
                                <label
                                    htmlFor="create_first_name"
                                    className="mb-1 block text-sm font-medium"
                                >
                                    First Name
                                </label>
                                <input
                                    id="create_first_name"
                                    type="text"
                                    value={createForm.data.first_name}
                                    onChange={(e) =>
                                        createForm.setData('first_name', e.target.value)
                                    }
                                    className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                                    maxLength={50}
                                    required
                                />
                                {createForm.errors.first_name && (
                                    <p className="mt-1 text-xs text-destructive">
                                        {createForm.errors.first_name}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label
                                    htmlFor="create_last_name"
                                    className="mb-1 block text-sm font-medium"
                                >
                                    Last Name
                                </label>
                                <input
                                    id="create_last_name"
                                    type="text"
                                    value={createForm.data.last_name}
                                    onChange={(e) =>
                                        createForm.setData('last_name', e.target.value)
                                    }
                                    className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                                    maxLength={50}
                                    required
                                />
                                {createForm.errors.last_name && (
                                    <p className="mt-1 text-xs text-destructive">
                                        {createForm.errors.last_name}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label
                                    htmlFor="create_grade"
                                    className="mb-1 block text-sm font-medium"
                                >
                                    Grade
                                </label>
                                <input
                                    id="create_grade"
                                    type="text"
                                    value={createForm.data.grade}
                                    onChange={(e) =>
                                        createForm.setData('grade', e.target.value)
                                    }
                                    className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                                    maxLength={10}
                                    required
                                />
                                {createForm.errors.grade && (
                                    <p className="mt-1 text-xs text-destructive">
                                        {createForm.errors.grade}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label htmlFor="create_user_id" className="mb-1 block text-sm font-medium">
                                    Student portal account <span className="font-normal text-muted-foreground">(optional)</span>
                                </label>
                                <select
                                    id="create_user_id"
                                    value={createForm.data.user_id}
                                    onChange={(e) => createForm.setData('user_id', e.target.value)}
                                    className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                                >
                                    <option value="">Link later</option>
                                    {users.map((user) => (
                                        <option key={user.id} value={user.id} disabled={students.some((student) => student.user_id === user.id)}>
                                            {user.name} · {user.email}
                                        </option>
                                    ))}
                                </select>
                                {createForm.errors.user_id && (
                                    <p className="mt-1 text-xs text-destructive">{createForm.errors.user_id}</p>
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
                                    disabled={createForm.processing}
                                    className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-50"
                                >
                                    {createForm.processing ? 'Saving…' : 'Create Student'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {editingStudent && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="w-full max-w-md rounded-xl border bg-background p-6 shadow-lg">
                        <h2 className="text-lg font-semibold">Edit Student</h2>
                        <form onSubmit={handleUpdate} className="mt-4 space-y-4">
                            <div>
                                <label
                                    htmlFor="edit_first_name"
                                    className="mb-1 block text-sm font-medium"
                                >
                                    First Name
                                </label>
                                <input
                                    id="edit_first_name"
                                    type="text"
                                    value={editForm.data.first_name}
                                    onChange={(e) =>
                                        editForm.setData('first_name', e.target.value)
                                    }
                                    className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                                    maxLength={50}
                                    required
                                />
                                {editForm.errors.first_name && (
                                    <p className="mt-1 text-xs text-destructive">
                                        {editForm.errors.first_name}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label
                                    htmlFor="edit_last_name"
                                    className="mb-1 block text-sm font-medium"
                                >
                                    Last Name
                                </label>
                                <input
                                    id="edit_last_name"
                                    type="text"
                                    value={editForm.data.last_name}
                                    onChange={(e) =>
                                        editForm.setData('last_name', e.target.value)
                                    }
                                    className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                                    maxLength={50}
                                    required
                                />
                                {editForm.errors.last_name && (
                                    <p className="mt-1 text-xs text-destructive">
                                        {editForm.errors.last_name}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label
                                    htmlFor="edit_grade"
                                    className="mb-1 block text-sm font-medium"
                                >
                                    Grade
                                </label>
                                <input
                                    id="edit_grade"
                                    type="text"
                                    value={editForm.data.grade}
                                    onChange={(e) =>
                                        editForm.setData('grade', e.target.value)
                                    }
                                    className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                                    maxLength={10}
                                    required
                                />
                                {editForm.errors.grade && (
                                    <p className="mt-1 text-xs text-destructive">
                                        {editForm.errors.grade}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label htmlFor="edit_user_id" className="mb-1 block text-sm font-medium">
                                    Student portal account
                                </label>
                                <select
                                    id="edit_user_id"
                                    value={editForm.data.user_id}
                                    onChange={(e) => editForm.setData('user_id', e.target.value)}
                                    className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                                >
                                    <option value="">No account linked</option>
                                    {users.map((user) => (
                                        <option
                                            key={user.id}
                                            value={user.id}
                                            disabled={students.some(
                                                (student) =>
                                                    student.user_id === user.id &&
                                                getStudentId(student) !== getStudentId(editingStudent),
                                            )}
                                        >
                                            {user.name} · {user.email}
                                        </option>
                                    ))}
                                </select>
                                {editForm.errors.user_id && (
                                    <p className="mt-1 text-xs text-destructive">{editForm.errors.user_id}</p>
                                )}
                            </div>

                            <div className="flex justify-end gap-2">
                                <button
                                    type="button"
                                    onClick={() => setEditingStudent(null)}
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

            {deletingStudent && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div
                        role="alertdialog"
                        aria-modal="true"
                        className="w-full max-w-md rounded-xl border bg-card p-6 text-foreground shadow-lg"
                    >
                        <div className="flex items-start gap-3">
                            <AlertTriangle className="mt-0.5 size-5 shrink-0 text-destructive" />
                            <div>
                                <h2 className="text-lg font-semibold text-foreground">Delete Student</h2>
                                <p className="mt-2 text-sm text-muted-foreground">
                                    Are you sure you want to delete{' '}
                                    <span className="font-semibold text-gold">
                                        {deletingStudent.first_name} {deletingStudent.last_name}
                                    </span>
                                    ? This action cannot be undone.
                                </p>
                            </div>
                        </div>

                        <div className="mt-6 flex justify-end gap-2">
                            <button
                                type="button"
                                onClick={() => setDeletingStudent(null)}
                                className="rounded-md border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-muted"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={handleConfirmDelete}
                                disabled={deleteForm.processing}
                                className="rounded-md bg-crimson px-4 py-2 text-sm font-medium text-white hover:bg-crimson/90 disabled:opacity-50"
                            >
                                {deleteForm.processing ? 'Deleting…' : 'Delete Student'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </AppLayout>
    );
}
