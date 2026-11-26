import { Head, Link, useForm, usePage } from '@inertiajs/react';
import {
    ArrowLeft,
    ClipboardList,
    GraduationCap,
    Hash,
    Pencil,
    Trash2,
    User,
} from 'lucide-react';
import { useState, type FormEvent } from 'react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import AppLayout from '@/layouts/app-layout';
import PrintButton from '@/components/print-button';
import { destroy, index, show, update } from '@/routes/students';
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
    student: Student;
    users: StudentAccount[];
}

export default function StudentsShow({ student, users }: Props) {
    const permissions = usePage().props.auth.permissions ?? [];
    const canUpdate = permissions.includes('students.update');
    const canDelete = permissions.includes('students.delete');
    const [isEditOpen, setIsEditOpen] = useState(false);
    const [isDeleteOpen, setIsDeleteOpen] = useState(false);
    const studentId = student.student_id ?? student.id!;
    const fullName = `${student.first_name} ${student.last_name}`;
    const initials =
        `${student.first_name.charAt(0)}${student.last_name.charAt(0)}`.toUpperCase();

    const editForm = useForm({
        first_name: student.first_name,
        last_name: student.last_name,
        grade: student.grade,
        user_id: student.user_id ? String(student.user_id) : '',
    });
    const deleteForm = useForm();

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Students', href: index.url() },
        { title: fullName, href: show.url(studentId) },
    ];

    const openEdit = () => {
        editForm.setData({
            first_name: student.first_name,
            last_name: student.last_name,
            grade: student.grade,
            user_id: student.user_id ? String(student.user_id) : '',
        });
        editForm.clearErrors();
        setIsEditOpen(true);
    };

    const closeEdit = () => {
        if (!editForm.processing) {
            setIsEditOpen(false);
        }
    };

    const handleUpdate = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        editForm.put(update.url(studentId), {
            preserveScroll: true,
            onSuccess: () => setIsEditOpen(false),
        });
    };

    const handleDelete = () => {
        deleteForm.delete(destroy.url(studentId), {
            preserveScroll: true,
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={fullName} />

            <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 p-4 sm:p-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                        <Link
                            href={index.url()}
                            className="inline-flex size-9 shrink-0 items-center justify-center rounded-md border bg-background text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                            aria-label="Back to Students"
                        >
                            <ArrowLeft className="size-4" />
                        </Link>
                        <div>
                            <p className="text-sm font-medium text-primary">Student profile</p>
                            <h1 className="text-2xl font-semibold tracking-tight">{fullName}</h1>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 print-hidden">
                        <PrintButton />
                        {permissions.includes('grades.view') && (
                            <Link
                                href={`/students/${studentId}/progress`}
                                className="inline-flex h-9 items-center gap-2 rounded-md border bg-background px-3 text-sm font-medium shadow-xs transition-colors hover:bg-muted"
                            >
                                <GraduationCap className="size-4" />
                                Academic progress
                            </Link>
                        )}
                        {permissions.includes('assignments.view') && (
                            <Link
                                href={`/students/${studentId}/coursework`}
                                className="inline-flex h-9 items-center gap-2 rounded-md border bg-background px-3 text-sm font-medium shadow-xs transition-colors hover:bg-muted"
                            >
                                <ClipboardList className="size-4" />
                                Coursework
                            </Link>
                        )}
                        <Link
                            href={`/students/${studentId}/services`}
                            className="inline-flex h-9 items-center gap-2 rounded-md border bg-background px-3 text-sm font-medium shadow-xs transition-colors hover:bg-muted"
                        >
                            <ClipboardList className="size-4" />
                            Services
                        </Link>
                        {canUpdate && (
                            <button
                                type="button"
                                onClick={openEdit}
                                className="inline-flex h-9 items-center gap-2 rounded-md border bg-background px-3 text-sm font-medium shadow-xs transition-colors hover:bg-muted"
                            >
                                <Pencil className="size-4" />
                                Edit
                            </button>
                        )}
                        {canDelete && (
                            <button
                                type="button"
                                onClick={() => setIsDeleteOpen(true)}
                                className="inline-flex h-9 items-center gap-2 rounded-md border border-destructive/30 bg-background px-3 text-sm font-medium text-destructive transition-colors hover:bg-destructive/10"
                            >
                                <Trash2 className="size-4" />
                                Delete
                            </button>
                        )}
                    </div>
                </div>

                <section className="overflow-hidden rounded-xl border bg-card shadow-sm">
                    <div className="border-b bg-gradient-to-r from-primary/10 via-primary/5 to-transparent p-6 sm:p-8">
                        <div className="flex items-center gap-5">
                            <div className="flex size-16 shrink-0 items-center justify-center rounded-full bg-primary text-xl font-semibold text-primary-foreground shadow-sm">
                                {initials}
                            </div>
                            <div>
                                <h2 className="text-xl font-semibold">{fullName}</h2>
                                <p className="mt-1 text-sm text-muted-foreground">
                                    Enrolled student
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="grid gap-px bg-border sm:grid-cols-3">
                        <div className="flex items-start gap-3 bg-card p-5 sm:p-6">
                            <div className="rounded-lg bg-primary/10 p-2.5 text-primary">
                                <User className="size-5" />
                            </div>
                            <div className="min-w-0">
                                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                                    Full name
                                </p>
                                <p className="mt-1 font-medium">{fullName}</p>
                            </div>
                        </div>
                        <div className="flex items-start gap-3 bg-card p-5 sm:p-6">
                            <div className="rounded-lg bg-primary/10 p-2.5 text-primary">
                                <GraduationCap className="size-5" />
                            </div>
                            <div>
                                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                                    Grade
                                </p>
                                <p className="mt-1 font-medium">{student.grade}</p>
                            </div>
                        </div>
                        <div className="flex items-start gap-3 bg-card p-5 sm:p-6">
                            <div className="rounded-lg bg-primary/10 p-2.5 text-primary">
                                <Hash className="size-5" />
                            </div>
                            <div>
                                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                                    Student ID
                                </p>
                                <p className="mt-1 font-medium">{studentId}</p>
                            </div>
                        </div>
                    </div>
                </section>

                <section className="rounded-xl border bg-card p-5 shadow-sm">
                    <h2 className="font-semibold">Student portal access</h2>
                    {student.user ? (
                        <p className="mt-2 text-sm text-muted-foreground">
                            Linked to {student.user.name} ({student.user.email}).
                        </p>
                    ) : (
                        <p className="mt-2 text-sm text-muted-foreground">
                            No student account is linked. Link an existing account to enable course enrollment.
                        </p>
                    )}
                </section>
            </div>

            <Dialog open={isEditOpen} onOpenChange={(open) => open ? setIsEditOpen(true) : closeEdit()}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Edit student</DialogTitle>
                        <DialogDescription>
                            Update the student&apos;s details and portal access.
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={handleUpdate} className="space-y-4">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="grid gap-2">
                                <label htmlFor="show_edit_first_name" className="text-sm font-medium">
                                    First name
                                </label>
                                <input
                                    id="show_edit_first_name"
                                    type="text"
                                    autoComplete="given-name"
                                    value={editForm.data.first_name}
                                    onChange={(event) => editForm.setData('first_name', event.target.value)}
                                    className="h-9 w-full rounded-md border bg-background px-3 text-sm outline-none ring-offset-background focus:ring-2 focus:ring-ring"
                                    maxLength={50}
                                    required
                                />
                                {editForm.errors.first_name && (
                                    <p className="text-xs text-destructive">{editForm.errors.first_name}</p>
                                )}
                            </div>

                            <div className="grid gap-2">
                                <label htmlFor="show_edit_last_name" className="text-sm font-medium">
                                    Last name
                                </label>
                                <input
                                    id="show_edit_last_name"
                                    type="text"
                                    autoComplete="family-name"
                                    value={editForm.data.last_name}
                                    onChange={(event) => editForm.setData('last_name', event.target.value)}
                                    className="h-9 w-full rounded-md border bg-background px-3 text-sm outline-none ring-offset-background focus:ring-2 focus:ring-ring"
                                    maxLength={50}
                                    required
                                />
                                {editForm.errors.last_name && (
                                    <p className="text-xs text-destructive">{editForm.errors.last_name}</p>
                                )}
                            </div>
                        </div>

                        <div className="grid gap-2">
                            <label htmlFor="show_edit_user_id" className="text-sm font-medium">
                                Student portal account
                            </label>
                            <select
                                id="show_edit_user_id"
                                value={editForm.data.user_id}
                                onChange={(event) => editForm.setData('user_id', event.target.value)}
                                className="h-9 w-full rounded-md border bg-background px-3 text-sm outline-none ring-offset-background focus:ring-2 focus:ring-ring"
                            >
                                <option value="">No account linked</option>
                                {users.map((user) => (
                                    <option key={user.id} value={user.id}>
                                        {user.name} · {user.email}
                                    </option>
                                ))}
                            </select>
                            {editForm.errors.user_id && (
                                <p className="text-xs text-destructive">{editForm.errors.user_id}</p>
                            )}
                        </div>

                        <div className="grid gap-2">
                            <label htmlFor="show_edit_grade" className="text-sm font-medium">
                                Grade
                            </label>
                            <input
                                id="show_edit_grade"
                                type="text"
                                value={editForm.data.grade}
                                onChange={(event) => editForm.setData('grade', event.target.value)}
                                className="h-9 w-full rounded-md border bg-background px-3 text-sm outline-none ring-offset-background focus:ring-2 focus:ring-ring"
                                maxLength={10}
                                required
                            />
                            {editForm.errors.grade && (
                                <p className="text-xs text-destructive">{editForm.errors.grade}</p>
                            )}
                        </div>

                        <DialogFooter>
                            <button type="button" onClick={closeEdit} disabled={editForm.processing} className="h-9 rounded-md border px-4 text-sm font-medium hover:bg-muted disabled:opacity-50">
                                Cancel
                            </button>
                            <button type="submit" disabled={editForm.processing} className="h-9 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50">
                                {editForm.processing ? 'Saving…' : 'Save changes'}
                            </button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            <Dialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Delete student</DialogTitle>
                        <DialogDescription>
                            Are you sure you want to delete <span className="font-medium text-foreground">{fullName}</span>? This action cannot be undone.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <button type="button" onClick={() => setIsDeleteOpen(false)} disabled={deleteForm.processing} className="h-9 rounded-md border border-border px-4 text-sm font-medium text-foreground hover:bg-muted disabled:opacity-50">
                            Cancel
                        </button>
                        <button type="button" onClick={handleDelete} disabled={deleteForm.processing} className="h-9 rounded-md bg-destructive px-4 text-sm font-medium text-destructive-foreground hover:bg-destructive/90 disabled:opacity-50">
                            {deleteForm.processing ? 'Deleting…' : 'Delete student'}
                        </button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}
