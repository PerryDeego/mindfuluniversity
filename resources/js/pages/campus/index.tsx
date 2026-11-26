import { Head, router, useForm, usePage } from '@inertiajs/react';
import { Megaphone, Trash2 } from 'lucide-react';
import { type FormEvent } from 'react';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';

interface Post {
    id: number;
    type: 'announcement' | 'event';
    title: string;
    body: string;
    starts_at: string | null;
    ends_at: string | null;
    published_at: string | null;
}

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Campus life', href: '/campus' }];
const inputClass = 'h-10 w-full rounded-md border bg-background px-3 text-sm';

export default function CampusIndex({ posts }: { posts: Post[] }) {
    const permissions = usePage().props.auth.permissions ?? [];
    const canManage = permissions.includes('communications.manage');
    const form = useForm({
        type: 'announcement',
        title: '',
        body: '',
        starts_at: '',
        ends_at: '',
        published: true,
    });
    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        form.post('/campus', { preserveScroll: true, onSuccess: () => form.reset('title', 'body', 'starts_at', 'ends_at') });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Campus life" />
            <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 p-4 sm:p-6">
                <header><p className="text-sm font-medium text-primary">School community</p><h1 className="text-2xl font-semibold tracking-tight">Campus life</h1><p className="mt-1 text-sm text-muted-foreground">Publish announcements and events to the student center.</p></header>
                {canManage && (
                    <form onSubmit={submit} className="space-y-4 rounded-2xl border bg-card p-5 shadow-sm">
                        <h2 className="flex items-center gap-2 font-semibold"><Megaphone className="size-5 text-primary" />Create a campus post</h2>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <label className="text-sm font-medium">Post type<select value={form.data.type} onChange={(event) => form.setData('type', event.target.value)} className={`${inputClass} mt-1`}><option value="announcement">Announcement</option><option value="event">Campus event</option></select></label>
                            <label className="text-sm font-medium">Title<input value={form.data.title} onChange={(event) => form.setData('title', event.target.value)} maxLength={160} required className={`${inputClass} mt-1`} /></label>
                            <label className="text-sm font-medium">Starts<input type="datetime-local" value={form.data.starts_at} onChange={(event) => form.setData('starts_at', event.target.value)} className={`${inputClass} mt-1`} /></label>
                            <label className="text-sm font-medium">Ends<input type="datetime-local" value={form.data.ends_at} onChange={(event) => form.setData('ends_at', event.target.value)} className={`${inputClass} mt-1`} /></label>
                        </div>
                        <label className="block text-sm font-medium">Details<textarea value={form.data.body} onChange={(event) => form.setData('body', event.target.value)} rows={4} maxLength={10000} required className="mt-1 w-full rounded-md border bg-background p-2 text-sm" /></label>
                        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.data.published} onChange={(event) => form.setData('published', event.target.checked)} />Publish now</label>
                        {Object.values(form.errors).map((error) => <p key={error} className="text-sm text-destructive">{error}</p>)}
                        <button type="submit" disabled={form.processing} className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">Save post</button>
                    </form>
                )}
                <section className="rounded-2xl border bg-card p-5 shadow-sm">
                    <h2 className="font-semibold">Posts</h2>
                    <div className="mt-3 divide-y">
                        {posts.map((post) => <article key={post.id} className="flex items-start justify-between gap-4 py-4">
                            <div><p className="text-xs font-medium capitalize text-primary">{post.type} · {post.published_at ? 'Published' : 'Draft'}</p><h3 className="mt-1 font-medium">{post.title}</h3><p className="mt-1 whitespace-pre-wrap text-sm text-muted-foreground">{post.body}</p></div>
                            {canManage && (
                                <button type="button" aria-label={`Delete ${post.title}`} onClick={() => router.delete(`/campus/${post.id}`, { preserveScroll: true })} className="rounded-md p-2 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"><Trash2 className="size-4" /></button>
                            )}
                        </article>)}
                        {posts.length === 0 && <p className="py-6 text-sm text-muted-foreground">No posts yet.</p>}
                    </div>
                </section>
            </main>
        </AppLayout>
    );
}
