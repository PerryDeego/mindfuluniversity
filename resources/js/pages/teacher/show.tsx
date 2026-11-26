import { Head, Link, router } from '@inertiajs/react';
import { ArrowLeft, BookOpen, Trash2, User } from 'lucide-react';
import Swal from 'sweetalert2';
import 'sweetalert2/dist/sweetalert2.min.css';
import AppLayout from '@/layouts/app-layout';
import { destroy, index, show } from '@/routes/teachers';
import type { BreadcrumbItem } from '@/types';

interface Teacher {
    id?: number;
    teacher_id?: number;
    tenant_id: number;
    first_name: string;
    last_name: string;
    subject: string;
    created_at?: string;
    updated_at?: string;
}

interface Props {
    teacher: Teacher;
}

export default function TeachersShow({ teacher }: Props) {
    const teacherId = teacher.teacher_id ?? teacher.id!;

    const breadcrumbs: BreadcrumbItem[] = [
        {
            title: 'Teachers',
            href: index.url(),
        },
        {
            title: `${teacher.first_name} ${teacher.last_name}`,
            href: show.url(teacherId),
        },
    ];

    const handleDelete = async () => {
        const result = await Swal.fire({
            title: `Delete ${teacher.first_name} ${teacher.last_name}?`,
            text: 'This action cannot be undone.',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Delete teacher',
            cancelButtonText: 'Cancel',
            reverseButtons: true,
            buttonsStyling: false,
            customClass: {
                popup: 'rounded-2xl border border-border bg-card text-foreground shadow-2xl',
                title: 'text-xl font-semibold',
                htmlContainer: 'text-sm text-muted-foreground',
                actions: 'gap-2',
                confirmButton: 'rounded-md bg-crimson px-4 py-2 text-sm font-medium text-white hover:bg-crimson/90',
                cancelButton: 'rounded-md border border-border bg-card px-4 py-2 text-sm font-medium text-foreground hover:bg-muted',
            },
        });

        if (!result.isConfirmed) return;
        router.delete(destroy.url(teacherId));
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`${teacher.first_name} ${teacher.last_name}`} />

            <div className="flex flex-1 flex-col gap-6 p-6">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link
                            href={index.url()}
                            className="inline-flex items-center justify-center rounded-md border p-2 text-muted-foreground hover:bg-muted hover:text-foreground"
                            title="Back to Teachers"
                        >
                            <ArrowLeft className="size-4" />
                        </Link>
                        <div>
                            <h1 className="text-2xl font-semibold tracking-tight">
                                {teacher.first_name} {teacher.last_name}
                            </h1>
                            <p className="text-sm text-muted-foreground">
                                Teacher Profile &amp; Details
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={handleDelete}
                        className="inline-flex items-center gap-2 rounded-md border border-destructive/30 px-4 py-2 text-sm font-medium text-destructive hover:bg-destructive/10"
                    >
                        <Trash2 className="size-4" />
                        Delete Teacher
                    </button>
                </div>

                <div className="max-w-2xl rounded-xl border bg-card p-6 shadow-sm">
                    <div className="grid gap-6 sm:grid-cols-2">
                        <div className="flex items-start gap-3">
                            <div className="rounded-lg bg-primary/10 p-2.5 text-primary">
                                <User className="size-5" />
                            </div>
                            <div>
                                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                                    Full Name
                                </p>
                                <p className="mt-1 text-base font-medium">
                                    {teacher.first_name} {teacher.last_name}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-start gap-3">
                            <div className="rounded-lg bg-primary/10 p-2.5 text-primary">
                                <BookOpen className="size-5" />
                            </div>
                            <div>
                                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                                    Subject
                                </p>
                                <p className="mt-1 text-base font-medium">
                                    {teacher.subject}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
