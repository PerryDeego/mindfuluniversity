import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, GraduationCap, Printer } from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';

interface Row {
    course: string;
    term: string;
    credits: number;
    status: string;
    average: number | null;
    letter: string | null;
}
interface Props {
    school: string;
    student: { name: string; grade: string };
    issued_at: string;
    gpa: number | null;
    rows: Row[];
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Student center', href: '/student-center' },
    { title: 'Academic transcript', href: '/transcript' },
];

export default function Transcript({ school, student, issued_at, gpa, rows }: Props) {
    const credits = rows.filter((row) => row.status === 'completed').reduce((total, row) => total + row.credits, 0);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Academic transcript" />
            <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 p-4 sm:p-8">
                <header className="print-hidden flex flex-wrap items-center justify-between gap-3">
                    <Link href="/student-center" className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4" />Student center</Link>
                    <button type="button" onClick={() => window.print()} className="inline-flex h-9 items-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground"><Printer className="size-4" />Print / Save as PDF</button>
                </header>
                <article className="rounded-2xl border bg-card p-6 shadow-sm print:rounded-none print:border-0 print:p-0 print:shadow-none">
                    <div className="flex items-start justify-between gap-4 border-b pb-5">
                        <div className="flex items-center gap-3">
                            <span className="rounded-xl bg-primary/10 p-3 text-primary"><GraduationCap className="size-6" /></span>
                            <div><p className="text-sm font-medium text-primary">Academic record</p><h1 className="text-2xl font-semibold">{school}</h1></div>
                        </div>
                        <div className="text-right text-xs text-muted-foreground"><p>Issued</p><p className="mt-1 font-medium text-foreground">{issued_at}</p></div>
                    </div>
                    <div className="grid gap-3 border-b py-5 text-sm sm:grid-cols-4">
                        <div><p className="text-xs text-muted-foreground">Student</p><p className="mt-1 font-medium">{student.name}</p></div>
                        <div><p className="text-xs text-muted-foreground">Current grade</p><p className="mt-1 font-medium">{student.grade}</p></div>
                        <div><p className="text-xs text-muted-foreground">Completed credits</p><p className="mt-1 font-medium">{credits.toFixed(2)}</p></div>
                        <div><p className="text-xs text-muted-foreground">Cumulative GPA</p><p className="mt-1 font-medium">{gpa === null ? '—' : gpa.toFixed(2)}</p></div>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="mt-5 w-full min-w-[560px] text-left text-sm">
                            <thead className="border-b bg-muted/40 text-xs uppercase tracking-wide text-muted-foreground"><tr><th className="px-3 py-3">Course</th><th className="px-3 py-3">Term</th><th className="px-3 py-3 text-right">Credits</th><th className="px-3 py-3 text-right">Average</th><th className="px-3 py-3 text-right">Grade</th><th className="px-3 py-3 text-right">Status</th></tr></thead>
                            <tbody className="divide-y">
                                {rows.map((row, index) => <tr key={`${row.course}-${row.term}-${index}`}>
                                    <td className="px-3 py-3 font-medium">{row.course}</td><td className="px-3 py-3 text-muted-foreground">{row.term}</td><td className="px-3 py-3 text-right">{row.credits.toFixed(2)}</td><td className="px-3 py-3 text-right">{row.average === null ? '—' : `${row.average.toFixed(1)}%`}</td><td className="px-3 py-3 text-right font-semibold">{row.letter ?? '—'}</td><td className="px-3 py-3 text-right capitalize text-muted-foreground">{row.status}</td>
                                </tr>)}
                                {rows.length === 0 && <tr><td colSpan={6} className="px-3 py-12 text-center text-muted-foreground">No academic records are available yet.</td></tr>}
                            </tbody>
                        </table>
                    </div>
                    <p className="mt-8 border-t pt-4 text-xs text-muted-foreground">This transcript reflects the records currently available in the school portal. Use your browser’s print dialog and choose “Save as PDF” to download a copy.</p>
                </article>
            </main>
        </AppLayout>
    );
}
