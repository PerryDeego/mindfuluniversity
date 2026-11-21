import { Head, Link, router } from '@inertiajs/react';
import { Eye, Pencil, Plus, Trash2 } from 'lucide-react';
import Swal from 'sweetalert2';
import 'sweetalert2/dist/sweetalert2.min.css';
import AppLayout from '@/layouts/app-layout';
import { index } from '@/routes/enrollments';
import type { BreadcrumbItem } from '@/types';

interface Enrollment {
    id: number;
    student_id: number;
    course_id: number;
    created_at: string;
    student?: { name: string };
    course?: { name: string };
}

interface Props {
    enrollments: Enrollment[];
}

export default function EnrollmentIndex({ enrollments }: Props) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Enrollments', href: index.url() },
    ];

    const deleteEnrollment = async (enrollment: Enrollment) => {
        const result = await Swal.fire({
            title: 'Delete this enrollment?',
            text: 'This action cannot be undone.',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Delete enrollment',
            cancelButtonText: 'Cancel',
            reverseButtons: true,
            buttonsStyling: false,
            customClass: {
                popup: 'rounded-2xl border border-slate-200 bg-white text-slate-950 shadow-2xl dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100',
                title: 'text-xl font-semibold',
                htmlContainer: 'text-sm text-slate-600 dark:text-slate-300',
                actions: 'gap-2',
                confirmButton: 'rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700',
                cancelButton: 'rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-900 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:hover:bg-slate-800',
            },
        });

        if (!result.isConfirmed) return;

        router.delete(`/enrollments/${enrollment.id}`);
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Enrollments" />

            <div className="flex flex-1 flex-col gap-6 p-6">
                <div className="flex items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight">Enrollments</h1>
                        <p className="text-sm text-muted-foreground">
                            Manage student course enrollments.
                        </p>
                    </div>

                    <Link
                        href="/enrollments/create"
                        className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
                    >
                        <Plus className="size-4" />
                        New Enrollment
                    </Link>
                </div>

                <div className="overflow-hidden rounded-xl border bg-card shadow-sm">
                    {enrollments.length === 0 ? (
                        <div className="p-10 text-center">
                            <p className="font-medium">No enrollments yet</p>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Create an enrollment to get started.
                            </p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="border-b bg-muted/50 text-muted-foreground">
                                    <tr>
                                        <th className="px-5 py-3 font-medium">Student</th>
                                        <th className="px-5 py-3 font-medium">Course</th>
                                        <th className="px-5 py-3 font-medium">Enrolled</th>
                                        <th className="px-5 py-3 text-right font-medium">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y">
                                    {enrollments.map((enrollment) => (
                                        <tr key={enrollment.id}>
                                            <td className="px-5 py-4">
                                                {enrollment.student?.name ?? `Student #${enrollment.student_id}`}
                                            </td>
                                            <td className="px-5 py-4">
                                                {enrollment.course?.name ?? `Course #${enrollment.course_id}`}
                                            </td>
                                            <td className="px-5 py-4 text-muted-foreground">
                                                {new Date(enrollment.created_at).toLocaleDateString()}
                                            </td>
                                            <td className="space-x-1 px-5 py-4 text-right">
                                                <Link
                                                    href={`/enrollments/${enrollment.id}`}
                                                    aria-label="View enrollment"
                                                    className="inline-flex rounded-md p-2 hover:bg-muted"
                                                >
                                                    <Eye className="size-4" />
                                                </Link>
                                                <Link
                                                    href={`/enrollments/${enrollment.id}/edit`}
                                                    aria-label="Edit enrollment"
                                                    className="inline-flex rounded-md p-2 hover:bg-muted"
                                                >
                                                    <Pencil className="size-4" />
                                                </Link>
                                                <button
                                                    type="button"
                                                    onClick={() => deleteEnrollment(enrollment)}
                                                    aria-label="Delete enrollment"
                                                    className="inline-flex rounded-md p-2 text-destructive hover:bg-muted"
                                                >
                                                    <Trash2 className="size-4" />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}