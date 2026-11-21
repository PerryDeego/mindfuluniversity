import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, BookOpen, Pencil, PlaySquare } from 'lucide-react';
import { useState } from 'react';
import AppLayout from '@/layouts/app-layout';
import { index, update } from '@/routes/courses';
import type { BreadcrumbItem } from '@/types';

interface Course {
    course_id: number;
    tenant_id: number;
    course_name: string;
    teacher_id: number;
    credit_hours: number;
}

interface Teacher {
    teacher_id: number;
    first_name: string;
    last_name: string;
}

interface Props {
    course: Course;
    teachers: Teacher[];
    canEditCourse: boolean;
    canManageCourseContent: boolean;
}

export default function CourseShow({ course, teachers, canEditCourse, canManageCourseContent }: Props) {
    const [isEditing, setIsEditing] = useState(false);
    const [courseName, setCourseName] = useState(course.course_name);
    const [teacherId, setTeacherId] = useState(String(course.teacher_id));
    const [creditHours, setCreditHours] = useState(String(course.credit_hours));
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [processing, setProcessing] = useState(false);
    const teacher = teachers.find((item) => item.teacher_id === course.teacher_id);

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Courses', href: index.url() },
        { title: course.course_name, href: '#' },
    ];

    const handleUpdate = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setProcessing(true);

        // Update from the show page, then reload the page with the updated course.
        import('@inertiajs/react').then(({ router }) => {
            router.put(update.url(course.course_id), {
                course_name: courseName,
                teacher_id: teacherId,
                credit_hours: creditHours,
            }, {
                onSuccess: () => setIsEditing(false),
                onError: (validationErrors) => setErrors(validationErrors as Record<string, string>),
                onFinish: () => setProcessing(false),
            });
        });
    };

    const cancelEdit = () => {
        setCourseName(course.course_name);
        setTeacherId(String(course.teacher_id));
        setCreditHours(String(course.credit_hours));
        setErrors({});
        setIsEditing(false);
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={course.course_name} />

            <div className="flex flex-1 flex-col gap-6 p-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <div className="rounded-lg bg-primary/10 p-2.5 text-primary">
                            <BookOpen className="size-5" />
                        </div>
                        <div>
                            <h1 className="text-2xl font-semibold tracking-tight">
                                {course.course_name}
                            </h1>
                            <p className="text-sm text-muted-foreground">Course details</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <Link
                            href={index.url()}
                            className="inline-flex items-center gap-2 rounded-md border px-4 py-2 text-sm font-medium hover:bg-muted"
                        >
                            <ArrowLeft className="size-4" />
                            Back to Courses
                        </Link>
                        {!isEditing && (
                            <>
                                {canManageCourseContent && (
                                    <Link
                                        href={`/courses/${course.course_id}/modules`}
                                        className="inline-flex items-center gap-2 rounded-md border px-4 py-2 text-sm font-medium hover:bg-muted"
                                    >
                                        <PlaySquare className="size-4" />
                                        Course content
                                    </Link>
                                )}
                                {canEditCourse && (
                                    <button
                                        type="button"
                                        onClick={() => setIsEditing(true)}
                                        className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
                                    >
                                        <Pencil className="size-4" />
                                        Edit Course
                                    </button>
                                )}
                            </>
                        )}
                    </div>
                </div>

                <section className="rounded-xl border bg-card shadow-sm">
                    <div className="border-b px-5 py-4">
                        <h2 className="font-semibold">
                            {isEditing ? 'Edit course details' : 'Course information'}
                        </h2>
                    </div>

                    {isEditing ? (
                        <form onSubmit={handleUpdate} className="space-y-5 p-5">
                            <div>
                                <label htmlFor="course_credits" className="mb-1 block text-sm font-medium">Credit hours</label>
                                <input id="course_credits" type="number" min="0.01" max="30" step="0.01" value={creditHours} onChange={(event) => setCreditHours(event.target.value)} required className="w-full rounded-md border bg-background px-3 py-2 text-sm" />
                                {errors.credit_hours && <p className="mt-1 text-xs text-destructive">{errors.credit_hours}</p>}
                            </div>
                            <div>
                                <label
                                    htmlFor="course_name"
                                    className="mb-1 block text-sm font-medium"
                                >
                                    Name
                                </label>
                                <input
                                    id="course_name"
                                    type="text"
                                    value={courseName}
                                    onChange={(event) => setCourseName(event.target.value)}
                                    maxLength={100}
                                    required
                                    className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                                />
                                {errors.course_name && (
                                    <p className="mt-1 text-xs text-destructive">{errors.course_name}</p>
                                )}
                            </div>

                            <div>
                                <label
                                    htmlFor="course_teacher"
                                    className="mb-1 block text-sm font-medium"
                                >
                                    Teacher
                                </label>
                                <select
                                    id="course_teacher"
                                    value={teacherId}
                                    onChange={(event) => setTeacherId(event.target.value)}
                                    required
                                    className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                                >
                                    {teachers.map((item) => (
                                        <option key={item.teacher_id} value={item.teacher_id}>
                                            {item.first_name} {item.last_name}
                                        </option>
                                    ))}
                                </select>
                                {errors.teacher_id && (
                                    <p className="mt-1 text-xs text-destructive">
                                        {errors.teacher_id}
                                    </p>
                                )}
                            </div>

                            <div className="flex justify-end gap-2">
                                <button
                                    type="button"
                                    onClick={cancelEdit}
                                    disabled={processing}
                                    className="rounded-md border px-4 py-2 text-sm disabled:opacity-50"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-50"
                                >
                                    {processing ? 'Saving…' : 'Save Changes'}
                                </button>
                            </div>
                        </form>
                    ) : (
                        <dl className="divide-y">
                            <div className="grid gap-1 px-5 py-4 sm:grid-cols-[160px_1fr] sm:gap-4">
                                <dt className="text-sm font-medium text-muted-foreground">Credit hours</dt>
                                <dd className="text-sm">{course.credit_hours}</dd>
                            </div>
                            <div className="grid gap-1 px-5 py-4 sm:grid-cols-[160px_1fr] sm:gap-4">
                                <dt className="text-sm font-medium text-muted-foreground">Name</dt>
                                <dd className="text-sm">{course.course_name}</dd>
                            </div>
                            <div className="grid gap-1 px-5 py-4 sm:grid-cols-[160px_1fr] sm:gap-4">
                                <dt className="text-sm font-medium text-muted-foreground">Teacher</dt>
                                <dd className="text-sm">
                                    {teacher ? `${teacher.first_name} ${teacher.last_name}` : '—'}
                                </dd>
                            </div>
                        </dl>
                    )}
                </section>
            </div>
        </AppLayout>
    );
}