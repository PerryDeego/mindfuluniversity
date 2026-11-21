import { Head, useForm } from '@inertiajs/react';
import { Plus, Save, Trash2 } from 'lucide-react';
import { type FormEvent } from 'react';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';

interface Grade { letter_grade: string; minimum_percent: number; gpa_points: number }
const breadcrumbs: BreadcrumbItem[] = [{ title: 'Grading scale', href: '/grading-scale' }];
const inputClass = 'h-10 w-full rounded-md border bg-background px-3 text-sm';

export default function GradingScaleEdit({ scale }: { scale: Grade[] }) {
    const form = useForm({ scale: scale.map((grade) => ({ ...grade })) });
    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        form.put('/grading-scale', { preserveScroll: true });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Grading scale" />
            <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 p-4 sm:p-6">
                <header><p className="text-sm font-medium text-primary">Academic setup</p><h1 className="text-2xl font-semibold">Custom grading scale</h1><p className="mt-1 text-sm text-muted-foreground">These thresholds determine report-card letters and the GPA used by students. Teachers can enter scores but cannot change the school scale.</p></header>
                <form onSubmit={submit} className="space-y-4 rounded-2xl border bg-card p-5 shadow-sm">
                    <div className="grid grid-cols-[1fr_1fr_1fr_auto] gap-3 border-b pb-2 text-xs font-medium text-muted-foreground"><span>Letter / grade label</span><span>Minimum percentage</span><span>GPA points</span><span /></div>
                    {form.data.scale.map((grade, index) => <div key={index} className="grid grid-cols-[1fr_1fr_1fr_auto] items-start gap-3">
                        <label className="sr-only" htmlFor={`grade-label-${index}`}>Letter grade label</label>
                        <input id={`grade-label-${index}`} value={grade.letter_grade} maxLength={12} onChange={(event) => form.setData('scale', form.data.scale.map((row, rowIndex) => rowIndex === index ? { ...row, letter_grade: event.target.value } : row))} required className={inputClass} />
                        <label className="sr-only" htmlFor={`grade-min-${index}`}>Minimum percentage</label>
                        <input id={`grade-min-${index}`} type="number" min={0} max={100} step="0.01" value={grade.minimum_percent} onChange={(event) => form.setData('scale', form.data.scale.map((row, rowIndex) => rowIndex === index ? { ...row, minimum_percent: Number(event.target.value) } : row))} required className={inputClass} />
                        <label className="sr-only" htmlFor={`grade-gpa-${index}`}>GPA points</label>
                        <input id={`grade-gpa-${index}`} type="number" min={0} max={4} step="0.01" value={grade.gpa_points} onChange={(event) => form.setData('scale', form.data.scale.map((row, rowIndex) => rowIndex === index ? { ...row, gpa_points: Number(event.target.value) } : row))} required className={inputClass} />
                        <button type="button" disabled={form.data.scale.length <= 2} onClick={() => form.setData('scale', form.data.scale.filter((_, rowIndex) => rowIndex !== index))} aria-label={`Remove grade row ${index + 1}`} className="rounded-md p-2 text-muted-foreground hover:bg-destructive/10 hover:text-destructive disabled:opacity-40"><Trash2 className="size-4" /></button>
                    </div>)}
                    {Object.values(form.errors).map((error) => <p key={error} className="text-sm text-destructive">{error}</p>)}
                    <div className="flex flex-wrap justify-between gap-3 border-t pt-4">
                        <button type="button" onClick={() => form.setData('scale', [...form.data.scale, { letter_grade: '', minimum_percent: 0, gpa_points: 0 }])} disabled={form.data.scale.length >= 20} className="inline-flex items-center gap-2 rounded-md border px-3 py-2 text-sm"><Plus className="size-4" />Add grade</button>
                        <button type="submit" disabled={form.processing} className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"><Save className="size-4" />Save grading scale</button>
                    </div>
                </form>
            </main>
        </AppLayout>
    );
}
