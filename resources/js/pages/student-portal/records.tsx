import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, FileText, ShieldAlert } from 'lucide-react';
import { type FormEvent } from 'react';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';

interface Hold {
    id: number;
    type: string;
    title: string;
    details: string | null;
    severity: string;
    resolution_steps: string | null;
    due_at: string | null;
    is_open: boolean;
}

interface DocumentRequest {
    id: number;
    type: string;
    purpose: string | null;
    status: string;
    notes: string | null;
    requested_at: string;
    fulfilled_at: string | null;
}

interface Props {
    student: {
        id: number;
        first_name: string;
        last_name: string;
        preferred_name: string | null;
        grade: string;
        phone: string | null;
        address_line_1: string | null;
        address_line_2: string | null;
        city: string | null;
        state_province: string | null;
        postal_code: string | null;
        country: string | null;
        emergency_contact_name: string | null;
        emergency_contact_relationship: string | null;
        emergency_contact_phone: string | null;
        email: string | null;
    };
    holds: Hold[];
    documents: DocumentRequest[];
    can: { update_profile: boolean; request_document: boolean };
    documentTypes: string[];
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Student center', href: '/student-center' },
    { title: 'Records & profile', href: '/my-records' },
];

const inputClass = 'h-10 w-full rounded-md border bg-background px-3 text-sm';

export default function StudentRecords({ student, holds, documents, can, documentTypes }: Props) {
    const profile = useForm({
        first_name: student.first_name,
        last_name: student.last_name,
        preferred_name: student.preferred_name ?? '',
        phone: student.phone ?? '',
        address_line_1: student.address_line_1 ?? '',
        address_line_2: student.address_line_2 ?? '',
        city: student.city ?? '',
        state_province: student.state_province ?? '',
        postal_code: student.postal_code ?? '',
        country: student.country ?? '',
        emergency_contact_name: student.emergency_contact_name ?? '',
        emergency_contact_relationship: student.emergency_contact_relationship ?? '',
        emergency_contact_phone: student.emergency_contact_phone ?? '',
    });
    const document = useForm({ document_type: documentTypes[0] ?? '', purpose: '' });

    const submitProfile = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        profile.patch('/my-records', { preserveScroll: true });
    };

    const submitDocument = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        document.post('/my-records/documents', {
            preserveScroll: true,
            onSuccess: () => document.reset('purpose'),
        });
    };

    const openHolds = holds.filter((hold) => hold.is_open);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Records & profile" />
            <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 p-4 sm:p-6">
                <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <p className="text-sm font-medium text-primary">Student records</p>
                        <h1 className="text-2xl font-semibold tracking-tight">Profile & compliance</h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Keep your contact details current and review holds or document requests.
                        </p>
                    </div>
                    <Link href="/student-center" className="inline-flex h-9 items-center gap-2 rounded-md border bg-background px-3 text-sm font-medium transition hover:bg-muted">
                        <ArrowLeft className="size-4" />
                        Student center
                    </Link>
                </header>

                {openHolds.length > 0 && (
                    <section className="space-y-3 rounded-2xl border border-destructive/30 bg-destructive/5 p-5">
                        <h2 className="flex items-center gap-2 font-semibold text-destructive">
                            <ShieldAlert className="size-5" />
                            Active holds
                        </h2>
                        {openHolds.map((hold) => (
                            <article key={hold.id} className="rounded-xl border bg-card p-4">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <h3 className="font-medium">{hold.title}</h3>
                                    <span className="rounded-full bg-destructive/10 px-2 py-0.5 text-xs font-medium capitalize text-destructive">
                                        {hold.severity}
                                    </span>
                                </div>
                                {hold.details && <p className="mt-2 text-sm text-muted-foreground">{hold.details}</p>}
                                {hold.resolution_steps && (
                                    <p className="mt-2 text-sm"><span className="font-medium">To resolve:</span> {hold.resolution_steps}</p>
                                )}
                                {hold.due_at && <p className="mt-1 text-xs text-muted-foreground">Due {hold.due_at}</p>}
                            </article>
                        ))}
                    </section>
                )}

                <section className="rounded-2xl border bg-card p-5 shadow-sm">
                    <h2 className="font-semibold">Personal & contact information</h2>
                    <p className="mt-1 text-sm text-muted-foreground">Your school email is {student.email ?? 'not linked'}.</p>
                    <form onSubmit={submitProfile} className="mt-5 grid gap-4 sm:grid-cols-2">
                        <label className="text-sm font-medium">First name<input className={`${inputClass} mt-1`} value={profile.data.first_name} onChange={(event) => profile.setData('first_name', event.target.value)} maxLength={50} required disabled={!can.update_profile} /></label>
                        <label className="text-sm font-medium">Last name<input className={`${inputClass} mt-1`} value={profile.data.last_name} onChange={(event) => profile.setData('last_name', event.target.value)} maxLength={50} required disabled={!can.update_profile} /></label>
                        <label className="text-sm font-medium">Preferred name<input className={`${inputClass} mt-1`} value={profile.data.preferred_name} onChange={(event) => profile.setData('preferred_name', event.target.value)} maxLength={80} disabled={!can.update_profile} /></label>
                        <label className="text-sm font-medium">Phone<input className={`${inputClass} mt-1`} value={profile.data.phone} onChange={(event) => profile.setData('phone', event.target.value)} maxLength={40} disabled={!can.update_profile} /></label>
                        <label className="text-sm font-medium sm:col-span-2">Address line 1<input className={`${inputClass} mt-1`} value={profile.data.address_line_1} onChange={(event) => profile.setData('address_line_1', event.target.value)} disabled={!can.update_profile} /></label>
                        <label className="text-sm font-medium sm:col-span-2">Address line 2<input className={`${inputClass} mt-1`} value={profile.data.address_line_2} onChange={(event) => profile.setData('address_line_2', event.target.value)} disabled={!can.update_profile} /></label>
                        <label className="text-sm font-medium">City<input className={`${inputClass} mt-1`} value={profile.data.city} onChange={(event) => profile.setData('city', event.target.value)} disabled={!can.update_profile} /></label>
                        <label className="text-sm font-medium">State / province<input className={`${inputClass} mt-1`} value={profile.data.state_province} onChange={(event) => profile.setData('state_province', event.target.value)} disabled={!can.update_profile} /></label>
                        <label className="text-sm font-medium">Postal code<input className={`${inputClass} mt-1`} value={profile.data.postal_code} onChange={(event) => profile.setData('postal_code', event.target.value)} disabled={!can.update_profile} /></label>
                        <label className="text-sm font-medium">Country<input className={`${inputClass} mt-1`} value={profile.data.country} onChange={(event) => profile.setData('country', event.target.value)} disabled={!can.update_profile} /></label>
                        <label className="text-sm font-medium">Emergency contact<input className={`${inputClass} mt-1`} value={profile.data.emergency_contact_name} onChange={(event) => profile.setData('emergency_contact_name', event.target.value)} disabled={!can.update_profile} /></label>
                        <label className="text-sm font-medium">Relationship<input className={`${inputClass} mt-1`} value={profile.data.emergency_contact_relationship} onChange={(event) => profile.setData('emergency_contact_relationship', event.target.value)} disabled={!can.update_profile} /></label>
                        <label className="text-sm font-medium">Emergency phone<input className={`${inputClass} mt-1`} value={profile.data.emergency_contact_phone} onChange={(event) => profile.setData('emergency_contact_phone', event.target.value)} disabled={!can.update_profile} /></label>
                        {Object.values(profile.errors).map((error) => <p key={error} className="text-sm text-destructive sm:col-span-2">{error}</p>)}
                        {can.update_profile && (
                            <div className="sm:col-span-2">
                                <button type="submit" disabled={profile.processing} className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">Save details</button>
                            </div>
                        )}
                    </form>
                </section>

                <div className="grid gap-6 lg:grid-cols-2">
                    <section className="rounded-2xl border bg-card p-5 shadow-sm">
                        <h2 className="flex items-center gap-2 font-semibold"><FileText className="size-5 text-primary" />Official documents</h2>
                        {can.request_document && (
                            <form onSubmit={submitDocument} className="mt-4 space-y-3">
                                <label className="block text-sm font-medium">Document type
                                    <select className={`${inputClass} mt-1`} value={document.data.document_type} onChange={(event) => document.setData('document_type', event.target.value)}>
                                        {documentTypes.map((type) => <option key={type} value={type}>{type}</option>)}
                                    </select>
                                </label>
                                <label className="block text-sm font-medium">Purpose (optional)<input className={`${inputClass} mt-1`} value={document.data.purpose} onChange={(event) => document.setData('purpose', event.target.value)} maxLength={160} /></label>
                                {Object.values(document.errors).map((error) => <p key={error} className="text-sm text-destructive">{error}</p>)}
                                <button type="submit" disabled={document.processing} className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">Request document</button>
                            </form>
                        )}
                        <div className="mt-5 divide-y">
                            {documents.map((item) => (
                                <div key={item.id} className="py-3">
                                    <div className="flex items-center justify-between gap-2">
                                        <p className="font-medium">{item.type}</p>
                                        <span className="text-xs capitalize text-muted-foreground">{item.status}</span>
                                    </div>
                                    <p className="text-xs text-muted-foreground">Requested {item.requested_at}</p>
                                    {item.notes && <p className="mt-1 text-sm">{item.notes}</p>}
                                </div>
                            ))}
                            {documents.length === 0 && <p className="py-4 text-sm text-muted-foreground">No document requests yet.</p>}
                        </div>
                    </section>

                    <section className="rounded-2xl border bg-card p-5 shadow-sm">
                        <h2 className="font-semibold">Hold history</h2>
                        <div className="mt-4 divide-y">
                            {holds.map((hold) => (
                                <div key={hold.id} className="py-3">
                                    <div className="flex items-center justify-between gap-2">
                                        <p className="font-medium">{hold.title}</p>
                                        <span className="text-xs text-muted-foreground">{hold.is_open ? 'Open' : 'Resolved'}</span>
                                    </div>
                                    <p className="text-xs text-muted-foreground">{hold.type}</p>
                                </div>
                            ))}
                            {holds.length === 0 && <p className="py-4 text-sm text-muted-foreground">You have no holds on your record.</p>}
                        </div>
                    </section>
                </div>
            </div>
        </AppLayout>
    );
}
