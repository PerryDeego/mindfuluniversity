import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, Pencil } from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import PrintButton from '@/components/print-button';
import { index } from '@/routes/enrollments';
import type { BreadcrumbItem } from '@/types';

interface Enrollment {
    id: number;
    student_id: number;
    course_id: number;
    created_at: string;
    updated_at: string;
    student?: { name: string };
    course?: { name: string };
}

interface Props {
    enrollment: Enrollment;
}

export default function EnrollmentShow({ enrollment }: Props) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Enrollments', href: index.url() },
        { title: `Enrollment #${enrollment.id}`, href: '#' },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Enrollment #${enrollment.id}`} />

            <div className="flex flex-1 flex-col gap-6 p-6">
                <div className="flex items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight">
                            Enrollment #{enrollment.id}
                        </h1>
                        <p className="text-sm text-muted-foreground">Enrollment details</p>
                    </div>
                    <div className="flex gap-2 print-hidden">
                        <PrintButton />
                        <Link
                            href={index.url()}
                            className="inline-flex items-center gap-2 rounded-md border px-4 py-2 text-sm hover:bg-muted"
                        >
                            <ArrowLeft className="size-4" />
                            Back
                        </Link>
                        <Link
                            href={`/enrollments/${enrollment.id}/edit`}
                            className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
                        >
                            <Pencil className="size-4" />
                            Edit
                        </Link>
                    </div>
                </div>

                <section className="max-w-2xl overflow-hidden rounded-xl border bg-card shadow-sm">
                    <dl className="divide-y">
                        <div className="grid gap-1 px-5 py-4 sm:grid-cols-[160px_1fr] sm:gap-4">
                            <dt className="text-sm font-medium text-muted-foreground">Student</dt>
                            <dd className="text-sm">
                                {enrollment.student?.name ?? `Student #${enrollment.student_id}`}
                            </dd>
                        </div>
                        <div className="grid gap-1 px-5 py-4 sm:grid-cols-[160px_1fr] sm:gap-4">
                            <dt className="text-sm font-medium text-muted-foreground">Course</dt>
                            <dd className="text-sm">
                                {enrollment.course?.name ?? `Course #${enrollment.course_id}`}
                            </dd>
                        </div>
                        <div className="grid gap-1 px-5 py-4 sm:grid-cols-[160px_1fr] sm:gap-4">
                            <dt className="text-sm font-medium text-muted-foreground">Created</dt>
                            <dd className="text-sm">
                                {new Date(enrollment.created_at).toLocaleString()}
                            </dd>
                        </div>
                    </dl>
                </section>
            </div>
        </AppLayout>
    );
}