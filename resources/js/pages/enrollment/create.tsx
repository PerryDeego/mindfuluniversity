import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import { index, store } from '@/routes/enrollments';
import type { BreadcrumbItem } from '@/types';

interface Option {
    id: number;
    name: string;
}

interface Props {
    students: Option[];
    courses: Option[];
}

export default function EnrollmentCreate({ students, courses }: Props) {
    const form = useForm({
        student_id: '',
        course_id: '',
    });

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Enrollments', href: index.url() },
        { title: 'New Enrollment', href: '#' },
    ];

    const submit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        form.post(store.url());
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="New Enrollment" />

            <div className="flex flex-1 flex-col gap-6 p-6">
                <div className="flex items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight">New Enrollment</h1>
                        <p className="text-sm text-muted-foreground">
                            Add a student to a course.
                        </p>
                    </div>
                    <Link
                        href={index.url()}
                        className="inline-flex items-center gap-2 rounded-md border px-4 py-2 text-sm hover:bg-muted"
                    >
                        <ArrowLeft className="size-4" />
                        Back to Enrollments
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
                                {form.processing ? 'Creating…' : 'Create Enrollment'}
                            </button>
                        </div>
                    </form>
                </section>
            </div>
        </AppLayout>
    );
}
