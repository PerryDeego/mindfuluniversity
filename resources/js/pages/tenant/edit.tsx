import { Head, useForm } from '@inertiajs/react';
import { Building2, Save } from 'lucide-react';
import type { FormEvent } from 'react';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';

interface Tenant {
    tenant_id: number;
    school_name: string;
    address: string | null;
    address_line_2: string | null;
    city: string | null;
    state_province: string | null;
    postal_code: string | null;
    country: string | null;
    graduation_credits_required: number;
}

interface Props {
    tenant: Tenant;
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'School profile', href: '/tenant' },
];

export default function TenantEdit({ tenant }: Props) {
    const form = useForm({
        school_name: tenant.school_name,
        address: tenant.address ?? '',
        address_line_2: tenant.address_line_2 ?? '',
        city: tenant.city ?? '',
        state_province: tenant.state_province ?? '',
        postal_code: tenant.postal_code ?? '',
        country: tenant.country ?? '',
        graduation_credits_required: tenant.graduation_credits_required,
    });

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        form.put('/tenant', { preserveScroll: true });
    };

    const inputClass = 'h-10 w-full rounded-md border bg-background px-3 text-sm outline-none ring-offset-background focus:ring-2 focus:ring-ring';

    const addressSummary = [
        [tenant.address, tenant.address_line_2].filter(Boolean).join(', '),
        [tenant.city, tenant.state_province].filter(Boolean).join(', '),
        tenant.postal_code,
        tenant.country,
    ].filter(Boolean).join(' ');

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="School profile" />
            <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 p-4 sm:p-6">
                <header>
                    <p className="text-sm font-medium text-primary">Administration</p>
                    <h1 className="text-2xl font-semibold tracking-tight">School profile</h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Keep your school&apos;s identity and contact information up to date.
                    </p>
                </header>

                <section className="overflow-hidden rounded-xl border bg-card shadow-sm">
                    <div className="flex items-center gap-3 border-b bg-gradient-to-r from-primary/10 to-transparent p-5">
                        <div className="rounded-lg bg-primary/10 p-2.5 text-primary">
                            <Building2 className="size-5" />
                        </div>
                        <div>
                            <h2 className="font-semibold">{tenant.school_name}</h2>
                            <p className="text-sm text-muted-foreground">School ID {tenant.tenant_id}</p>
                            {addressSummary && (
                                <p className="mt-1 text-xs text-muted-foreground">{addressSummary}</p>
                            )}
                        </div>
                    </div>

                    <form onSubmit={submit} className="space-y-5 p-5">
                        <div className="grid gap-2">
                            <label htmlFor="school_name" className="text-sm font-medium">School name</label>
                            <input
                                id="school_name"
                                value={form.data.school_name}
                                onChange={(event) => form.setData('school_name', event.target.value)}
                                autoComplete="organization"
                                maxLength={100}
                                required
                                className={inputClass}
                            />
                            {form.errors.school_name && <p className="text-sm text-destructive">{form.errors.school_name}</p>}
                        </div>

                        <div className="grid gap-2">
                            <label htmlFor="graduation_credits_required" className="text-sm font-medium">Graduation credit requirement</label>
                            <input
                                id="graduation_credits_required"
                                type="number"
                                min={1}
                                max={300}
                                value={form.data.graduation_credits_required}
                                onChange={(event) => form.setData('graduation_credits_required', Number(event.target.value))}
                                required
                                className={inputClass}
                            />
                            {form.errors.graduation_credits_required && <p className="text-sm text-destructive">{form.errors.graduation_credits_required}</p>}
                            <p className="text-xs text-muted-foreground">The student audit compares completed course credits against this school-wide target.</p>
                        </div>

                        <fieldset className="space-y-4 border-t pt-5">
                            <legend className="text-sm font-medium">
                                Address <span className="font-normal text-muted-foreground">(optional)</span>
                            </legend>
                            <p className="text-xs text-muted-foreground">
                                Leave every field blank to remove the school address.
                            </p>

                            <div className="grid gap-2">
                                <label htmlFor="address" className="text-sm font-medium">Street address</label>
                                <input
                                    id="address"
                                    value={form.data.address}
                                    onChange={(event) => form.setData('address', event.target.value)}
                                    autoComplete="address-line1"
                                    maxLength={200}
                                    className={inputClass}
                                />
                                {form.errors.address && <p className="text-sm text-destructive">{form.errors.address}</p>}
                            </div>

                            <div className="grid gap-2">
                                <label htmlFor="address_line_2" className="text-sm font-medium">
                                    Apartment, suite, unit <span className="font-normal text-muted-foreground">(optional)</span>
                                </label>
                                <input
                                    id="address_line_2"
                                    value={form.data.address_line_2}
                                    onChange={(event) => form.setData('address_line_2', event.target.value)}
                                    autoComplete="address-line2"
                                    maxLength={200}
                                    className={inputClass}
                                />
                                {form.errors.address_line_2 && <p className="text-sm text-destructive">{form.errors.address_line_2}</p>}
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <div className="grid gap-2">
                                    <label htmlFor="city" className="text-sm font-medium">City</label>
                                    <input
                                        id="city"
                                        value={form.data.city}
                                        onChange={(event) => form.setData('city', event.target.value)}
                                        autoComplete="address-level2"
                                        maxLength={100}
                                        className={inputClass}
                                    />
                                    {form.errors.city && <p className="text-sm text-destructive">{form.errors.city}</p>}
                                </div>

                                <div className="grid gap-2">
                                    <label htmlFor="state_province" className="text-sm font-medium">State / province</label>
                                    <input
                                        id="state_province"
                                        value={form.data.state_province}
                                        onChange={(event) => form.setData('state_province', event.target.value)}
                                        autoComplete="address-level1"
                                        maxLength={100}
                                        className={inputClass}
                                    />
                                    {form.errors.state_province && <p className="text-sm text-destructive">{form.errors.state_province}</p>}
                                </div>

                                <div className="grid gap-2">
                                    <label htmlFor="postal_code" className="text-sm font-medium">ZIP / postal code</label>
                                    <input
                                        id="postal_code"
                                        value={form.data.postal_code}
                                        onChange={(event) => form.setData('postal_code', event.target.value)}
                                        autoComplete="postal-code"
                                        maxLength={20}
                                        className={inputClass}
                                    />
                                    {form.errors.postal_code && <p className="text-sm text-destructive">{form.errors.postal_code}</p>}
                                </div>

                                <div className="grid gap-2">
                                    <label htmlFor="country" className="text-sm font-medium">Country</label>
                                    <input
                                        id="country"
                                        value={form.data.country}
                                        onChange={(event) => form.setData('country', event.target.value)}
                                        autoComplete="country-name"
                                        maxLength={100}
                                        className={inputClass}
                                    />
                                    {form.errors.country && <p className="text-sm text-destructive">{form.errors.country}</p>}
                                </div>
                            </div>
                        </fieldset>

                        <div className="flex justify-end border-t pt-4">
                            <button
                                type="submit"
                                disabled={form.processing}
                                className="inline-flex h-9 items-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition hover:bg-primary/90 disabled:opacity-50"
                            >
                                <Save className="size-4" />
                                {form.processing ? 'Saving…' : 'Save profile'}
                            </button>
                        </div>
                    </form>
                </section>
            </div>
        </AppLayout>
    );
}
