import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import { index, update } from '@/routes/enrollments';
import type { BreadcrumbItem } from '@/types';

interface Option {
    id: number;
    name: string;
}

interface Enrollment {
    id: number;
    student_id: number;
    course_id: number;
}

interface Props {
    enrollment: Enrollment;
    students: Option[];
    courses: Option[];
}

export default function EnrollmentEdit({ enrollment, students, courses }: Props) {
    const form = useForm({
        student_id: String(enrollment.student_id),
        course_id: String(enrollment.course_id),
    });

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Enrollments', href: index.url() },
        { title: `Enrollment #${enrollment.id}`, href: `/enrollments/${enrollment.id}` },
        { title: 'Edit', href: '#' },
    ];

    const submit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        form.put(update.url(enrollment.id));
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Edit Enrollment #${enrollment.id}`} />

            <div className="flex flex-1 flex-col gap-6 p-6">
                <div className="flex items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight">Edit Enrollment</h1>
                        <p className="text-sm text-muted-foreground">
                            Change the student or course for this enrollment.
                        </p>
                    </div>
                    <Link
                        href={`/enrollments/${enrollment.id}`}
                        className="inline-flex items-center gap-2 rounded-md border px-4 py-2 text-sm hover:bg-muted"
                    >
                        <ArrowLeft className="size-4" />
                        Back to Enrollment
                    </Link>
                </div>

                <section className="max-w-2xl rounded-xl border bg-card shadow-sm">
                    <form onSubmit={submit} className="space-y-5 p-5">
                        <div>
                            <label htmlFor="student_id" className="mb-1 block text-sm font-medium">
                                Student
                            </label>
                            <select
                                id="student_id"
                                value={form.data.student_id}
                                onChange={(event) => form.setData('student_id', event.target.value)}
                                required
                                className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                            >
                                <option value="">Select a student</option>
                                {students.map((student) => (
                                    <option key={student.id} value={student.id}>
                                        {student.name}
                                    </option>
                                ))}
                            </select>
                            {form.errors.student_id && (
                                <p className="mt-1 text-xs text-destructive">{form.errors.student_id}</p>
                            )}
                        </div>

                        <div>
                            <label htmlFor="course_id" className="mb-1 block text-sm font-medium">
                                Course
                            </label>
                            <select
                                id="course_id"
                                value={form.data.course_id}
                                onChange={(event) => form.setData('course_id', event.target.value)}
                                required
                                className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                            >
                                <option value="">Select a course</option>
                                {courses.map((course) => (
                                    <option key={course.id} value={course.id}>
                                        {course.name}
                                    </option>
                                ))}
                            </select>
                            {form.errors.course_id && (
                                <p className="mt-1 text-xs text-destructive">{form.errors.course_id}</p>
                            )}
                        </div>

                        <div className="flex justify-end border-t pt-4">
                            <button
                                type="submit"
                                disabled={form.processing}
                                className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-50"
                            >
                                {form.processing ? 'Saving…' : 'Save Changes'}
                            </button>
                        </div>
                    </form>
                </section>
            </div>
        </AppLayout>
    );
}