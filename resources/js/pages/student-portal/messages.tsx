import { Head, Link, router } from '@inertiajs/react';
import { ArrowLeft, Mail, Megaphone } from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';

interface Message {
    id: number;
    title: string;
    body: string;
    published_at: string | null;
    read_at: string | null;
    sender: string;
}

interface Announcement {
    id: number;
    type: string;
    title: string;
    body: string;
    published_at: string | null;
}

interface Props {
    student: { name: string; grade: string };
    messages: Message[];
    announcements: Announcement[];
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Student center', href: '/student-center' },
    { title: 'Messages', href: '/my-messages' },
];

export default function StudentMessages({ student, messages, announcements }: Props) {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Messages" />
            <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 p-4 sm:p-6">
                <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <p className="text-sm font-medium text-primary">{student.name} · Grade {student.grade}</p>
                        <h1 className="text-2xl font-semibold tracking-tight">Messages & announcements</h1>
                        <p className="mt-1 text-sm text-muted-foreground">Updates from your teachers, advisers, and school.</p>
                    </div>
                    <Link href="/student-center" className="inline-flex h-9 items-center gap-2 rounded-md border bg-background px-3 text-sm font-medium transition hover:bg-muted">
                        <ArrowLeft className="size-4" />
                        Student center
                    </Link>
                </header>

                <div className="grid gap-6 lg:grid-cols-2">
                    <section className="rounded-2xl border bg-card p-5 shadow-sm">
                        <h2 className="flex items-center gap-2 font-semibold"><Mail className="size-5 text-primary" />Inbox</h2>
                        <div className="mt-4 divide-y">
                            {messages.map((message) => (
                                <article key={message.id} className="py-4">
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <h3 className="font-medium">{message.title}</h3>
                                        {message.read_at === null && (
                                            <button type="button" onClick={() => router.patch(`/my-messages/${message.id}/read`, {}, { preserveScroll: true })} className="rounded-md border px-2 py-1 text-xs font-medium transition hover:bg-muted">
                                                Mark read
                                            </button>
                                        )}
                                    </div>
                                    <p className="text-xs text-muted-foreground">From {message.sender} · {message.published_at ?? 'Draft'}</p>
                                    <p className="mt-2 whitespace-pre-wrap text-sm">{message.body}</p>
                                </article>
                            ))}
                            {messages.length === 0 && <p className="py-4 text-sm text-muted-foreground">Your inbox is empty.</p>}
                        </div>
                    </section>

                    <section className="rounded-2xl border bg-card p-5 shadow-sm">
                        <h2 className="flex items-center gap-2 font-semibold"><Megaphone className="size-5 text-primary" />School announcements</h2>
                        <div className="mt-4 divide-y">
                            {announcements.map((post) => (
                                <article key={post.id} className="py-4">
                                    <p className="text-xs font-medium capitalize text-primary">{post.type}</p>
                                    <h3 className="mt-1 font-medium">{post.title}</h3>
                                    <p className="mt-1 whitespace-pre-wrap text-sm text-muted-foreground">{post.body}</p>
                                    <p className="mt-1 text-xs text-muted-foreground">{post.published_at}</p>
                                </article>
                            ))}
                            {announcements.length === 0 && <p className="py-4 text-sm text-muted-foreground">No announcements right now.</p>}
                        </div>
                    </section>
                </div>
            </div>
        </AppLayout>
    );
}
