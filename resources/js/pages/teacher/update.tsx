import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import { edit, index, show, update } from '@/routes/teachers';
import type { BreadcrumbItem } from '@/types';

interface Teacher {
    id?: number;
    teacher_id?: number;
    tenant_id: number;
    first_name: string;
    last_name: string;
    subject: string;
    user_id: number | null;
}

interface PortalUser {
    id: number;
    name: string;
    email: string;
    teacher?: { teacher_id: number; user_id: number } | null;
}

interface Props {
    teacher: Teacher;
    users: PortalUser[];
}

export default function TeachersUpdate({ teacher, users }: Props) {
    const teacherId = teacher.teacher_id ?? teacher.id!;

    const form = useForm({
        first_name: teacher.first_name,
        last_name: teacher.last_name,
        subject: teacher.subject,
        user_id: teacher.user_id ? String(teacher.user_id) : '',
    });

    const breadcrumbs: BreadcrumbItem[] = [
        {
            title: 'Teachers',
            href: index.url(),
        },
        {
            title: `${teacher.first_name} ${teacher.last_name}`,
            href: show.url(teacherId),
        },
        {
            title: 'Edit',
            href: edit.url(teacherId),
        },
    ];

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        form.put(update.url(teacherId));
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Edit ${teacher.first_name} ${teacher.last_name}`} />

            <div className="flex flex-1 flex-col gap-6 p-6">
                <div className="flex items-center gap-4">
                    <Link
                        href={index.url()}
                        className="inline-flex items-center justify-center rounded-md border p-2 text-muted-foreground hover:bg-muted hover:text-foreground"
                        aria-label="Back to Teachers"
                    >
                        <ArrowLeft className="size-4" />
                    </Link>
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight">
                            Edit Teacher
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            Update details for {teacher.first_name} {teacher.last_name}.
                        </p>
                    </div>
                </div>

                <div>
                    <label htmlFor="user_id" className="mb-1 block text-sm font-medium">
                        Portal account
                    </label>
                    <select
                        id="user_id"
                        value={form.data.user_id}
                        onChange={(event) => form.setData('user_id', event.target.value)}
                        className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                    >
                        <option value="">No linked account</option>
                        {users.map((user) => {
                            const linkedElsewhere = Boolean(
                                user.teacher && user.teacher.teacher_id !== teacherId,
                            );

                            return (
                                <option key={user.id} value={user.id} disabled={linkedElsewhere}>
                                    {user.name} · {user.email}{linkedElsewhere ? ' (already linked)' : ''}
                                </option>
                            );
                        })}
                    </select>
                    {form.errors.user_id && (
                        <p className="mt-1 text-xs text-destructive">{form.errors.user_id}</p>
                    )}
                    <p className="mt-1 text-xs text-muted-foreground">
                        Assign the Teacher role in Users &amp; Roles to enable instructor access.
                    </p>
                </div>

                <div className="max-w-xl rounded-xl border bg-card p-6 shadow-sm">
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label
                                htmlFor="first_name"
                                className="mb-1 block text-sm font-medium"
                            >
                                First Name
                            </label>
                            <input
                                id="first_name"
                                type="text"
                                value={form.data.first_name}
                                onChange={(e) =>
                                    form.setData('first_name', e.target.value)
                                }
                                className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                                maxLength={50}
                                required
                            />
                            {form.errors.first_name && (
                                <p className="mt-1 text-xs text-destructive">
                                    {form.errors.first_name}
                                </p>
                            )}
                        </div>

                        <div>
                            <label
                                htmlFor="last_name"
                                className="mb-1 block text-sm font-medium"
                            >
                                Last Name
                            </label>
                            <input
                                id="last_name"
                                type="text"
                                value={form.data.last_name}
                                onChange={(e) =>
                                    form.setData('last_name', e.target.value)
                                }
                                className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                                maxLength={50}
                                required
                            />
                            {form.errors.last_name && (
                                <p className="mt-1 text-xs text-destructive">
                                    {form.errors.last_name}
                                </p>
                            )}
                        </div>

                        <div>
                            <label
                                htmlFor="subject"
                                className="mb-1 block text-sm font-medium"
                            >
                                Subject
                            </label>
                            <input
                                id="subject"
                                type="text"
                                value={form.data.subject}
                                onChange={(e) =>
                                    form.setData('subject', e.target.value)
                                }
                                className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                                maxLength={50}
                                required
                            />
                            {form.errors.subject && (
                                <p className="mt-1 text-xs text-destructive">
                                    {form.errors.subject}
                                </p>
                            )}
                        </div>

                        <div className="flex items-center justify-end gap-2 pt-2">
                            <Link
                                href={index.url()}
                                className="rounded-md border px-4 py-2 text-sm hover:bg-muted"
                            >
                                Cancel
                            </Link>
                            <button
                                type="submit"
                                disabled={form.processing}
                                className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
                            >
                                {form.processing ? 'Updating...' : 'Update Teacher'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </AppLayout>
    );
}
