import { Head, useForm } from '@inertiajs/react';
import { BookOpenCheck, FilePlus2, Library, Save } from 'lucide-react';
import { type FormEvent } from 'react';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';

interface Section {
    id: number;
    course: string;
    term: string;
    section: string | null;
}

interface Assignment {
    id: number;
    section_id: number;
    course: string;
    title: string;
    due_at: string | null;
    points_possible: number;
    weight_percent: number;
}

interface Submission {
    id: number;
    assignment_id: number;
    title: string;
    student: string;
    response: string | null;
    submitted_at: string | null;
    has_file: boolean;
    score: number | null;
    points_possible: number;
    feedback: string | null;
}
interface Comment { id: number; title: string; body: string }

interface Props {
    sections: Section[];
    assignments: Assignment[];
    submissions: Submission[];
    commentBank: Comment[];
}

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Gradebook', href: '/gradebook' }];
const inputClass = 'h-10 w-full rounded-md border bg-background px-3 text-sm';

function GradeSubmission({ submission, commentBank }: { submission: Submission; commentBank: Comment[] }) {
    const form = useForm({ score: submission.score?.toString() ?? '', teacher_feedback: submission.feedback ?? '' });

    const save = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        form.patch(`/gradebook/submissions/${submission.id}`, { preserveScroll: true });
    };

    return (
        <article className="rounded-xl border bg-card p-4">
            <div className="flex flex-wrap justify-between gap-2">
                <div><h3 className="font-semibold">{submission.student}</h3><p className="text-sm text-muted-foreground">{submission.title} · {submission.submitted_at ? new Date(submission.submitted_at).toLocaleString() : 'Not submitted'}</p></div>
                {submission.has_file && <a href={`/submissions/${submission.id}/download`} className="text-sm font-medium text-primary hover:underline">Download submission</a>}
            </div>
            {submission.response && <p className="mt-3 whitespace-pre-wrap rounded-lg bg-muted/50 p-3 text-sm">{submission.response}</p>}
            <form onSubmit={save} className="mt-4 grid gap-3 md:grid-cols-[140px_1fr_auto]">
                <label className="text-xs font-medium">Score (max {submission.points_possible})
                    <input type="number" min={0} max={submission.points_possible} step="0.01" value={form.data.score} onChange={(event) => form.setData('score', event.target.value)} required className={`${inputClass} mt-1`} />
                    {form.errors.score && <span className="text-destructive">{form.errors.score}</span>}
                </label>
                <label className="text-xs font-medium">Feedback
                    {commentBank.length > 0 && <select defaultValue="" onChange={(event) => {
                        const comment = commentBank.find((item) => item.id === Number(event.target.value));
                        if (comment) {
                            form.setData('teacher_feedback', [form.data.teacher_feedback, comment.body].filter(Boolean).join('\n\n'));
                        }
                        event.target.value = '';
                    }} className={`${inputClass} mb-1 mt-1`}>
                        <option value="">Insert a comment bank entry</option>
                        {commentBank.map((comment) => <option key={comment.id} value={comment.id}>{comment.title}</option>)}
                    </select>}
                    <textarea value={form.data.teacher_feedback} onChange={(event) => form.setData('teacher_feedback', event.target.value)} maxLength={10000} rows={2} className="mt-1 w-full rounded-md border bg-background p-2 text-sm" />
                    {form.errors.teacher_feedback && <span className="text-destructive">{form.errors.teacher_feedback}</span>}
                </label>
                <button type="submit" disabled={form.processing} className="mt-5 inline-flex h-10 items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground disabled:opacity-50"><Save className="size-4" />Save grade</button>
            </form>
        </article>
    );
}

export default function Gradebook({ sections, assignments, submissions, commentBank }: Props) {
    const assignmentForm = useForm({
        section_id: sections[0]?.id.toString() ?? '',
        title: '',
        description: '',
        due_at: '',
        points_possible: '100',
        weight_percent: '100',
    });
    const resourceForm = useForm<{ section_id: string; title: string; resource_type: string; file: File | null; external_url: string }>({
        section_id: sections[0]?.id.toString() ?? '',
        title: '',
        resource_type: 'Study guide',
        file: null,
        external_url: '',
    });
    const commentForm = useForm({ title: '', body: '' });

    const createAssignment = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        assignmentForm.post(`/course-sections/${assignmentForm.data.section_id}/assignments`, {
            preserveScroll: true,
            onSuccess: () => assignmentForm.reset('title', 'description', 'due_at'),
        });
    };

    const shareResource = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        resourceForm.post(`/course-sections/${resourceForm.data.section_id}/resources`, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => resourceForm.reset('title', 'file', 'external_url'),
        });
    };
    const saveComment = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        commentForm.post('/gradebook/comments', { preserveScroll: true, onSuccess: () => commentForm.reset() });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Gradebook & class materials" />
            <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 p-4 sm:p-6">
                <header>
                    <p className="text-sm font-medium text-primary">Teaching workspace</p>
                    <h1 className="text-2xl font-semibold tracking-tight">Gradebook &amp; class materials</h1>
                    <p className="mt-1 text-sm text-muted-foreground">Manage coursework and grading for your assigned sections.</p>
                </header>

                <section className="grid gap-5 lg:grid-cols-2">
                    <form onSubmit={createAssignment} className="space-y-4 rounded-2xl border bg-card p-5 shadow-sm">
                        <div className="flex items-center gap-2"><FilePlus2 className="size-5 text-primary" /><h2 className="font-semibold">Publish assignment</h2></div>
                        <label className="block text-sm font-medium">Class
                            <select value={assignmentForm.data.section_id} onChange={(event) => assignmentForm.setData('section_id', event.target.value)} required className={`${inputClass} mt-1`}>
                                {sections.map((section) => <option key={section.id} value={section.id}>{section.course} · {section.term}{section.section ? ` · ${section.section}` : ''}</option>)}
                            </select>
                        </label>
                        <label className="block text-sm font-medium">Title<input value={assignmentForm.data.title} onChange={(event) => assignmentForm.setData('title', event.target.value)} required maxLength={160} className={`${inputClass} mt-1`} /></label>
                        <label className="block text-sm font-medium">Instructions<textarea value={assignmentForm.data.description} onChange={(event) => assignmentForm.setData('description', event.target.value)} rows={3} maxLength={10000} className="mt-1 w-full rounded-md border bg-background p-2 text-sm" /></label>
                        <div className="grid gap-3 sm:grid-cols-3">
                            <label className="text-sm font-medium">Deadline<input type="datetime-local" value={assignmentForm.data.due_at} onChange={(event) => assignmentForm.setData('due_at', event.target.value)} className={`${inputClass} mt-1`} /></label>
                            <label className="text-sm font-medium">Points<input type="number" min="0.01" step="0.01" value={assignmentForm.data.points_possible} onChange={(event) => assignmentForm.setData('points_possible', event.target.value)} required className={`${inputClass} mt-1`} /></label>
                            <label className="text-sm font-medium">Weight (%)<input type="number" min="0.01" max="100" step="0.01" value={assignmentForm.data.weight_percent} onChange={(event) => assignmentForm.setData('weight_percent', event.target.value)} required className={`${inputClass} mt-1`} /></label>
                        </div>
                        {Object.values(assignmentForm.errors).map((error) => <p key={error} className="text-sm text-destructive">{error}</p>)}
                        <button type="submit" disabled={assignmentForm.processing || sections.length === 0} className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-50">Publish assignment</button>
                    </form>

                    <form onSubmit={shareResource} className="space-y-4 rounded-2xl border bg-card p-5 shadow-sm">
                        <div className="flex items-center gap-2"><Library className="size-5 text-primary" /><h2 className="font-semibold">Share learning resource</h2></div>
                        <label className="block text-sm font-medium">Class
                            <select value={resourceForm.data.section_id} onChange={(event) => resourceForm.setData('section_id', event.target.value)} required className={`${inputClass} mt-1`}>
                                {sections.map((section) => <option key={section.id} value={section.id}>{section.course} · {section.term}</option>)}
                            </select>
                        </label>
                        <label className="block text-sm font-medium">Resource title<input value={resourceForm.data.title} onChange={(event) => resourceForm.setData('title', event.target.value)} required maxLength={160} className={`${inputClass} mt-1`} /></label>
                        <label className="block text-sm font-medium">Type
                            <select value={resourceForm.data.resource_type} onChange={(event) => resourceForm.setData('resource_type', event.target.value)} className={`${inputClass} mt-1`}>
                                {['Syllabus', 'Lecture slides', 'Study guide', 'Recorded lesson', 'Other'].map((type) => <option key={type}>{type}</option>)}
                            </select>
                        </label>
                        <label className="block text-sm font-medium">Upload file <input type="file" accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.txt,.jpg,.jpeg,.png,.mp4" onChange={(event) => resourceForm.setData('file', event.target.files?.[0] ?? null)} className="mt-2 block w-full text-sm" /></label>
                        <label className="block text-sm font-medium">or secure HTTPS link<input type="url" value={resourceForm.data.external_url} onChange={(event) => resourceForm.setData('external_url', event.target.value)} placeholder="https://…" className={`${inputClass} mt-1`} /></label>
                        {Object.values(resourceForm.errors).map((error) => <p key={error} className="text-sm text-destructive">{error}</p>)}
                        <button type="submit" disabled={resourceForm.processing || sections.length === 0} className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-50">Share with class</button>
                    </form>
                </section>

                <section className="rounded-2xl border bg-card p-5 shadow-sm">
                    <div className="flex items-center gap-2"><BookOpenCheck className="size-5 text-primary" /><h2 className="text-lg font-semibold">Assignments and weighted grades</h2></div>
                    {assignments.length ? <div className="mt-4 divide-y">
                        {assignments.map((assignment) => <article key={assignment.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                            <div><h3 className="font-medium">{assignment.title}</h3><p className="text-xs text-muted-foreground">{assignment.course} · {assignment.due_at ? `Due ${new Date(assignment.due_at).toLocaleString()}` : 'No deadline'}</p></div>
                            <p className="text-sm text-muted-foreground">{assignment.points_possible} points · weight {assignment.weight_percent}%</p>
                        </article>)}
                    </div> : <p className="mt-4 text-sm text-muted-foreground">No assignments have been published.</p>}
                </section>

                <section className="rounded-2xl border bg-card p-5 shadow-sm">
                    <h2 className="text-lg font-semibold">Submissions to grade</h2>
                    <form onSubmit={saveComment} className="mt-4 grid gap-2 rounded-lg bg-muted/40 p-3 sm:grid-cols-[200px_1fr_auto]">
                        <input value={commentForm.data.title} onChange={(event) => commentForm.setData('title', event.target.value)} maxLength={80} required placeholder="Comment title" aria-label="Comment title" className={inputClass} />
                        <input value={commentForm.data.body} onChange={(event) => commentForm.setData('body', event.target.value)} maxLength={2000} required placeholder="Reusable feedback comment" aria-label="Reusable feedback comment" className={inputClass} />
                        <button type="submit" disabled={commentForm.processing} className="rounded-md border px-3 text-sm font-medium hover:bg-muted">Save comment</button>
                        {Object.values(commentForm.errors).map((error) => <p key={error} className="text-sm text-destructive sm:col-span-3">{error}</p>)}
                    </form>
                    <div className="mt-4 space-y-3">
                        {submissions.map((submission) => <GradeSubmission key={submission.id} submission={submission} commentBank={commentBank} />)}
                        {submissions.length === 0 && <p className="py-8 text-center text-sm text-muted-foreground">Submitted student work will appear here.</p>}
                    </div>
                </section>
            </main>
        </AppLayout>
    );
}
