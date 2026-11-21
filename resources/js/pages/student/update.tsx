import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import { index, show, update } from '@/routes/students';
import type { BreadcrumbItem } from '@/types';

interface Student {
    id?: number;
    student_id?: number;
    tenant_id: number;
    first_name: string;
    last_name: string;
    grade: string;
}

interface Props {
    student: Student;
}

export default function StudentsUpdate({ student }: Props) {
    const studentId = student.student_id ?? student.id!;

    const form = useForm({
        first_name: student.first_name,
        last_name: student.last_name,
        grade: student.grade,
    });

    const breadcrumbs: BreadcrumbItem[] = [
        {
            title: 'Students',
            href: index.url(),
        },
        {
            title: `${student.first_name} ${student.last_name}`,
            href: show.url(studentId),
        },
    ];

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        form.put(update.url(studentId));
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Edit ${student.first_name} ${student.last_name}`} />

            <div className="flex flex-1 flex-col gap-6 p-6">
                <div className="flex items-center gap-4">
                    <Link
                        href={index.url()}
                        className="inline-flex items-center justify-center rounded-md border p-2 text-muted-foreground hover:bg-muted hover:text-foreground"
                        aria-label="Back to Students"
                    >
                        <ArrowLeft className="size-4" />
                    </Link>
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight">
                            Edit Student
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            Update details for {student.first_name} {student.last_name}.
                        </p>
                    </div>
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
                                htmlFor="grade"
                                className="mb-1 block text-sm font-medium"
                            >
                                Grade
                            </label>
                            <input
                                id="grade"
                                type="text"
                                value={form.data.grade}
                                onChange={(e) =>
                                    form.setData('grade', e.target.value)
                                }
                                className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                                maxLength={10}
                                required
                            />
                            {form.errors.grade && (
                                <p className="mt-1 text-xs text-destructive">
                                    {form.errors.grade}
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
                                {form.processing ? 'Updating...' : 'Update Student'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </AppLayout>
    );
}
