import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import { index, update } from '@/routes/courses';
import type { BreadcrumbItem } from '@/types';

interface Course {
    id: number;
    name: string;
    description: string | null;
}

interface Props {
    course: Course;
}

export default function CourseEdit({ course }: Props) {
    const form = useForm({
        name: course.name,
        description: course.description ?? '',
    });

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Courses', href: index.url() },
        { title: course.name, href: `/courses/${course.id}` },
        { title: 'Edit', href: '#' },
    ];

    const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        form.put(update.url(course.id));
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Edit ${course.name}`} />

            <div className="flex flex-1 flex-col gap-6 p-6">
                <div className="flex items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight">Edit Course</h1>
                        <p className="text-sm text-muted-foreground">
                            Update the course name and description.
                        </p>
                    </div>

                    <Link
                        href={`/courses/${course.id}`}
                        className="inline-flex items-center gap-2 rounded-md border px-4 py-2 text-sm font-medium hover:bg-muted"
                    >
                        <ArrowLeft className="size-4" />
                        Back to Course
                    </Link>
                </div>

                <section className="max-w-2xl rounded-xl border bg-card shadow-sm">
                    <form onSubmit={handleSubmit} className="space-y-5 p-5">
                        <div>
                            <label htmlFor="name" className="mb-1 block text-sm font-medium">
                                Name
                            </label>
                            <input
                                id="name"
                                type="text"
                                value={form.data.name}
                                onChange={(event) => form.setData('name', event.target.value)}
                                maxLength={100}
                                required
                                autoFocus
                                className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                            />
                            {form.errors.name && (
                                <p className="mt-1 text-xs text-destructive">
                                    {form.errors.name}
                                </p>
                            )}
                        </div>

                        <div>
                            <label
                                htmlFor="description"
                                className="mb-1 block text-sm font-medium"
                            >
                                Description{' '}
                                <span className="text-muted-foreground">(optional)</span>
                            </label>
                            <textarea
                                id="description"
                                value={form.data.description}
                                onChange={(event) =>
                                    form.setData('description', event.target.value)
                                }
                                maxLength={500}
                                rows={5}
                                className="w-full resize-y rounded-md border bg-background px-3 py-2 text-sm"
                            />
                            {form.errors.description && (
                                <p className="mt-1 text-xs text-destructive">
                                    {form.errors.description}
                                </p>
                            )}
                        </div>

                        <div className="flex justify-end gap-2 border-t pt-4">
                            <Link
                                href={`/courses/${course.id}`}
                                className="rounded-md border px-4 py-2 text-sm font-medium hover:bg-muted"
                            >
                                Cancel
                            </Link>
                            <button
                                type="submit"
                                disabled={form.processing}
                                className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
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