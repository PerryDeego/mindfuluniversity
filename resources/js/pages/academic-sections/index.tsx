import { Head, router, useForm } from '@inertiajs/react';
import { CalendarDays, Clock3, Pencil, Plus, Trash2 } from 'lucide-react';
import Swal from 'sweetalert2';
import 'sweetalert2/dist/sweetalert2.min.css';
import { useState, type FormEvent, type ReactNode } from 'react';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';

interface Term {
    id: number;
    name: string;
    start_date: string;
    end_date: string;
    registration_opens_at: string | null;
    registration_closes_at: string | null;
    is_active: boolean;
    sections_count: number;
}

interface Course {
    course_id: number;
    course_name: string;
}

interface Teacher {
    teacher_id: number;
    first_name: string;
    last_name: string;
}

interface Section {
    id: number;
    course_id: number;
    academic_term_id: number;
    teacher_id: number;
    section_name: string | null;
    delivery_mode: string;
    schedule_days: string[] | null;
    start_time: string | null;
    end_time: string | null;
    meeting_url: string | null;
    max_capacity: number | null;
    room_number: string | null;
    exam_dates: string[] | null;
    enrolled_count: number;
    waitlist_count: number;
    course: { course_name: string } | null;
    teacher: { first_name: string; last_name: string } | null;
    academic_term: { name: string } | null;
}

interface Props {
    terms: Term[];
    courses: Course[];
    teachers: Teacher[];
    sections: Section[];
    canManageTerms: boolean;
    canManageSections: boolean;
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Terms & sections', href: '/academic-sections' },
];

const weekdays = [
    ['mon', 'Monday'],
    ['tue', 'Tuesday'],
    ['wed', 'Wednesday'],
    ['thu', 'Thursday'],
    ['fri', 'Friday'],
    ['sat', 'Saturday'],
    ['sun', 'Sunday'],
];

const deliveryModes = [
    ['in_person', 'On campus'],
    ['online_live', 'Live online'],
    ['on_demand', 'On demand'],
    ['hybrid', 'Hybrid'],
];

const showSuccess = (title: string) => {
    void Swal.fire({
        toast: true,
        position: 'top-end',
        icon: 'success',
        title,
        showConfirmButton: false,
        timer: 2500,
    });
};

const sectionCourseName = (section: Section): string =>
    section.course?.course_name ?? `Course #${section.course_id}`;

const confirmDelete = async (title: string, text: string) => {
    const result = await Swal.fire({
        title,
        text,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Delete',
        cancelButtonText: 'Cancel',
        reverseButtons: true,
        buttonsStyling: false,
        customClass: {
            popup: 'rounded-2xl border border-border bg-background text-foreground shadow-2xl',
            title: 'text-xl font-semibold text-foreground',
            htmlContainer: 'text-sm text-muted-foreground',
            actions: 'gap-2',
            confirmButton: 'rounded-md bg-destructive px-4 py-2 text-sm font-medium text-destructive-foreground',
            cancelButton: 'rounded-md border bg-background px-4 py-2 text-sm font-medium hover:bg-muted',
        },
    });

    return result.isConfirmed;
};

export default function AcademicSections({
    terms,
    courses,
    teachers,
    sections,
    canManageTerms,
    canManageSections,
}: Props) {
    const [editingTerm, setEditingTerm] = useState<Term | null>(null);
    const [editingSection, setEditingSection] = useState<Section | null>(null);
    const termForm = useForm({
        name: '',
        start_date: '',
        end_date: '',
        registration_opens_at: '',
        registration_closes_at: '',
        is_active: true,
    });
    const sectionForm = useForm({
        course_id: '',
        academic_term_id: '',
        teacher_id: '',
        section_name: '',
        delivery_mode: 'in_person',
        schedule_days: [] as string[],
        start_time: '',
        end_time: '',
        meeting_url: '',
        max_capacity: '',
        room_number: '',
        exam_dates: '',
    });

    const submitTerm = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const options = {
            preserveScroll: true,
            onSuccess: () => {
                termForm.reset();
                termForm.setData('is_active', true);
                setEditingTerm(null);
                showSuccess(editingTerm ? 'Academic term updated' : 'Academic term created');
            },
        };
        if (editingTerm) {
            termForm.put(`/academic-terms/${editingTerm.id}`, options);
        } else {
            termForm.post('/academic-terms', options);
        }
    };

    const submitSection = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const options = {
            preserveScroll: true,
            onSuccess: () => {
                sectionForm.reset();
                sectionForm.setData('delivery_mode', 'in_person');
                sectionForm.setData('schedule_days', []);
                setEditingSection(null);
                showSuccess(editingSection ? 'Course section updated' : 'Course section created');
            },
        };
        sectionForm.transform((data) => ({
            ...data,
            exam_dates: data.exam_dates.split(',').map((date) => date.trim()).filter(Boolean),
        }));
        if (editingSection) {
            sectionForm.put(`/course-sections/${editingSection.id}`, options);
        } else {
            sectionForm.post('/course-sections', options);
        }
    };

    const openEditTerm = (term: Term) => {
        setEditingTerm(term);
        termForm.setData({
            name: term.name,
            start_date: term.start_date,
            end_date: term.end_date,
            registration_opens_at: term.registration_opens_at?.replace(' ', 'T').slice(0, 16) ?? '',
            registration_closes_at: term.registration_closes_at?.replace(' ', 'T').slice(0, 16) ?? '',
            is_active: term.is_active,
        });
        termForm.clearErrors();
        document.getElementById('term-form')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    };

    const openEditSection = (section: Section) => {
        setEditingSection(section);
        sectionForm.setData({
            course_id: String(section.course_id),
            academic_term_id: String(section.academic_term_id),
            teacher_id: String(section.teacher_id),
            section_name: section.section_name ?? '',
            delivery_mode: section.delivery_mode,
            schedule_days: section.schedule_days ?? [],
            start_time: section.start_time?.slice(0, 5) ?? '',
            end_time: section.end_time?.slice(0, 5) ?? '',
            meeting_url: section.meeting_url ?? '',
            max_capacity: section.max_capacity ? String(section.max_capacity) : '',
            room_number: section.room_number ?? '',
            exam_dates: (section.exam_dates ?? []).join(', '),
        });
        sectionForm.clearErrors();
        document.getElementById('section-form')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    };

    const cancelTermEdit = () => {
        setEditingTerm(null);
        termForm.reset();
        termForm.setData('is_active', true);
        termForm.clearErrors();
    };

    const cancelSectionEdit = () => {
        setEditingSection(null);
        sectionForm.reset();
        sectionForm.setData('delivery_mode', 'in_person');
        sectionForm.setData('schedule_days', []);
        sectionForm.clearErrors();
    };

    const removeTerm = async (term: Term) => {
        if (!(await confirmDelete(`Delete ${term.name}?`, 'Terms with course sections cannot be deleted.'))) return;
        router.delete(`/academic-terms/${term.id}`, {
            preserveScroll: true,
            onSuccess: () => showSuccess('Academic term deleted'),
            onError: (errors) => {
                void Swal.fire({
                    title: 'Term was not deleted',
                    text: Object.values(errors).join(' '),
                    icon: 'error',
                });
            },
        });
    };

    const removeSection = async (section: Section) => {
        if (!(await confirmDelete(`Delete ${sectionCourseName(section)}?`, 'Sections with enrolled or waitlisted students cannot be deleted.'))) return;
        router.delete(`/course-sections/${section.id}`, {
            preserveScroll: true,
            onSuccess: () => showSuccess('Course section deleted'),
            onError: (errors) => {
                void Swal.fire({
                    title: 'Section was not deleted',
                    text: Object.values(errors).join(' '),
                    icon: 'error',
                });
            },
        });
    };

    const scheduledMode = sectionForm.data.delivery_mode !== 'on_demand';

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Terms & course sections" />
            <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 p-4 sm:p-6">
                <header>
                    <p className="text-sm font-medium text-primary">Academic setup</p>
                    <h1 className="text-2xl font-semibold tracking-tight">Terms &amp; sections</h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Open registration windows and publish course offerings for the student catalog.
                    </p>
                </header>

                <div className="grid gap-6 lg:grid-cols-2">
                    {canManageTerms && (
                        <section className="rounded-xl border bg-card shadow-sm">
                            <div className="border-b p-5">
                                <h2 className="font-semibold">Create academic term</h2>
                                <p className="mt-1 text-sm text-muted-foreground">
                                    Students can enroll only while the term is active and registration is open.
                                </p>
                            </div>
                            <form id="term-form" onSubmit={submitTerm} className="space-y-4 p-5">
                                {editingTerm && (
                                    <p className="rounded-md bg-primary/10 px-3 py-2 text-sm text-primary">
                                        Editing {editingTerm.name}
                                    </p>
                                )}
                                <Field label="Term name" error={termForm.errors.name}>
                                    <input
                                        value={termForm.data.name}
                                        onChange={(event) => termForm.setData('name', event.target.value)}
                                        maxLength={100}
                                        required
                                        placeholder="Fall 2027"
                                        className={inputClass}
                                    />
                                </Field>
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <Field label="Starts" error={termForm.errors.start_date}>
                                        <input type="date" value={termForm.data.start_date} onChange={(event) => termForm.setData('start_date', event.target.value)} required className={inputClass} />
                                    </Field>
                                    <Field label="Ends" error={termForm.errors.end_date}>
                                        <input type="date" value={termForm.data.end_date} onChange={(event) => termForm.setData('end_date', event.target.value)} required className={inputClass} />
                                    </Field>
                                    <Field label="Registration opens" error={termForm.errors.registration_opens_at}>
                                        <input type="datetime-local" value={termForm.data.registration_opens_at} onChange={(event) => termForm.setData('registration_opens_at', event.target.value)} className={inputClass} />
                                    </Field>
                                    <Field label="Registration closes" error={termForm.errors.registration_closes_at}>
                                        <input type="datetime-local" value={termForm.data.registration_closes_at} onChange={(event) => termForm.setData('registration_closes_at', event.target.value)} className={inputClass} />
                                    </Field>
                                </div>
                                <label className="flex items-center gap-2 text-sm">
                                    <input type="checkbox" checked={termForm.data.is_active} onChange={(event) => termForm.setData('is_active', event.target.checked)} className="size-4 accent-primary" />
                                    Active term
                                </label>
                                <div className="flex gap-2">
                                    <button type="submit" disabled={termForm.processing} className={primaryButton}>
                                        {editingTerm ? <Pencil className="size-4" /> : <Plus className="size-4" />}
                                        {termForm.processing ? 'Saving…' : editingTerm ? 'Save term' : 'Create term'}
                                    </button>
                                    {editingTerm && <button type="button" onClick={cancelTermEdit} className="rounded-md border px-4 text-sm font-medium hover:bg-muted">Cancel</button>}
                                </div>
                            </form>
                        </section>
                    )}

                    {canManageSections && (
                        <section className="rounded-xl border bg-card shadow-sm">
                            <div className="border-b p-5">
                                <h2 className="font-semibold">Publish a course section</h2>
                                <p className="mt-1 text-sm text-muted-foreground">
                                    Choose the course, instructor, term, format, and optional seat limit.
                                </p>
                            </div>
                            <form id="section-form" onSubmit={submitSection} className="space-y-4 p-5">
                                {editingSection && (
                                    <p className="rounded-md bg-primary/10 px-3 py-2 text-sm text-primary">
                                        Editing {sectionCourseName(editingSection)}
                                    </p>
                                )}
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <Field label="Course" error={sectionForm.errors.course_id}>
                                        <select value={sectionForm.data.course_id} onChange={(event) => sectionForm.setData('course_id', event.target.value)} required className={inputClass}>
                                            <option value="">Select a course</option>
                                            {courses.map((course) => <option key={course.course_id} value={course.course_id}>{course.course_name}</option>)}
                                        </select>
                                    </Field>
                                    <Field label="Term" error={sectionForm.errors.academic_term_id}>
                                        <select value={sectionForm.data.academic_term_id} onChange={(event) => sectionForm.setData('academic_term_id', event.target.value)} required className={inputClass}>
                                            <option value="">Select a term</option>
                                            {terms.map((term) => <option key={term.id} value={term.id}>{term.name}</option>)}
                                        </select>
                                    </Field>
                                    <Field label="Instructor" error={sectionForm.errors.teacher_id}>
                                        <select value={sectionForm.data.teacher_id} onChange={(event) => sectionForm.setData('teacher_id', event.target.value)} required className={inputClass}>
                                            <option value="">Select a teacher</option>
                                            {teachers.map((teacher) => <option key={teacher.teacher_id} value={teacher.teacher_id}>{teacher.first_name} {teacher.last_name}</option>)}
                                        </select>
                                    </Field>
                                    <Field label="Section label" error={sectionForm.errors.section_name}>
                                        <input value={sectionForm.data.section_name} onChange={(event) => sectionForm.setData('section_name', event.target.value)} maxLength={80} placeholder="01 (optional)" className={inputClass} />
                                    </Field>
                                </div>

                                <Field label="Delivery format" error={sectionForm.errors.delivery_mode}>
                                    <select value={sectionForm.data.delivery_mode} onChange={(event) => sectionForm.setData('delivery_mode', event.target.value)} className={inputClass}>
                                        {deliveryModes.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                                    </select>
                                </Field>

                                {scheduledMode && (
                                    <>
                                        <fieldset className="space-y-2">
                                            <legend className="text-sm font-medium">Class days</legend>
                                            <div className="flex flex-wrap gap-2">
                                                {weekdays.map(([value, label]) => (
                                                    <label key={value} className={`cursor-pointer rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                                                        sectionForm.data.schedule_days.includes(value)
                                                            ? 'border-primary bg-primary/10 text-primary'
                                                            : 'text-muted-foreground hover:bg-muted'
                                                    }`}>
                                                        <input
                                                            type="checkbox"
                                                            checked={sectionForm.data.schedule_days.includes(value)}
                                                            onChange={(event) => {
                                                                const days = sectionForm.data.schedule_days;
                                                                sectionForm.setData(
                                                                    'schedule_days',
                                                                    event.target.checked
                                                                        ? [...days, value]
                                                                        : days.filter((day) => day !== value),
                                                                );
                                                            }}
                                                            className="sr-only"
                                                        />
                                                        {label.slice(0, 3)}
                                                    </label>
                                                ))}
                                            </div>
                                            {sectionForm.errors.schedule_days && <p className="text-sm text-destructive">{sectionForm.errors.schedule_days}</p>}
                                        </fieldset>

                                        <div className="grid gap-4 sm:grid-cols-2">
                                            <Field label="Start time" error={sectionForm.errors.start_time}>
                                                <input type="time" value={sectionForm.data.start_time} onChange={(event) => sectionForm.setData('start_time', event.target.value)} required className={inputClass} />
                                            </Field>
                                            <Field label="End time" error={sectionForm.errors.end_time}>
                                                <input type="time" value={sectionForm.data.end_time} onChange={(event) => sectionForm.setData('end_time', event.target.value)} required className={inputClass} />
                                            </Field>
                                        </div>
                                    </>
                                )}

                                {(sectionForm.data.delivery_mode === 'online_live' || sectionForm.data.delivery_mode === 'hybrid') && (
                                    <Field label="Meeting link" error={sectionForm.errors.meeting_url}>
                                        <input type="url" value={sectionForm.data.meeting_url} onChange={(event) => sectionForm.setData('meeting_url', event.target.value)} placeholder="https://…" required className={inputClass} />
                                    </Field>
                                )}

                                <Field label="Maximum seats" error={sectionForm.errors.max_capacity}>
                                    <input type="number" min={1} value={sectionForm.data.max_capacity} onChange={(event) => sectionForm.setData('max_capacity', event.target.value)} placeholder="Unlimited" className={inputClass} />
                                </Field>
                                {scheduledMode && (
                                    <div className="grid gap-4 sm:grid-cols-2">
                                        <Field label="Room number" error={sectionForm.errors.room_number}>
                                            <input value={sectionForm.data.room_number} onChange={(event) => sectionForm.setData('room_number', event.target.value)} maxLength={80} placeholder="Building A · Room 204" className={inputClass} />
                                        </Field>
                                        <Field label="Exam dates (comma-separated)" error={sectionForm.errors.exam_dates}>
                                            <input value={sectionForm.data.exam_dates} onChange={(event) => sectionForm.setData('exam_dates', event.target.value)} placeholder="2027-05-10, 2027-06-15" className={inputClass} />
                                        </Field>
                                    </div>
                                )}
                                {(courses.length === 0 || teachers.length === 0 || terms.length === 0) && (
                                    <p className="text-xs text-amber-700 dark:text-amber-300">
                                        Add a course, teacher, and academic term before publishing sections.
                                    </p>
                                )}
                                <div className="flex gap-2">
                                    <button type="submit" disabled={sectionForm.processing || courses.length === 0 || teachers.length === 0 || terms.length === 0} className={primaryButton}>
                                        {editingSection ? <Pencil className="size-4" /> : <Plus className="size-4" />}
                                        {sectionForm.processing ? 'Saving…' : editingSection ? 'Save section' : 'Publish section'}
                                    </button>
                                    {editingSection && <button type="button" onClick={cancelSectionEdit} className="rounded-md border px-4 text-sm font-medium hover:bg-muted">Cancel</button>}
                                </div>
                            </form>
                        </section>
                    )}
                </div>

                <section className="rounded-xl border bg-card shadow-sm">
                    <div className="border-b p-5">
                        <h2 className="font-semibold">Academic terms</h2>
                    </div>
                    {terms.length === 0 ? (
                        <p className="p-6 text-sm text-muted-foreground">No terms configured yet.</p>
                    ) : (
                        <div className="divide-y">
                            {terms.map((term) => (
                                <div key={term.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
                                    <div className="flex items-start gap-3">
                                        <CalendarDays className="mt-0.5 size-4 text-primary" />
                                        <div>
                                            <p className="font-medium">{term.name}</p>
                                            <p className="text-sm text-muted-foreground">
                                                {term.start_date} – {term.end_date} · {term.sections_count} sections
                                            </p>
                                            <p className="mt-1 text-xs text-muted-foreground">
                                                Registration {term.registration_opens_at ? `opens ${term.registration_opens_at}` : 'open now'}
                                                {term.registration_closes_at ? ` · closes ${term.registration_closes_at}` : ''}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${term.is_active ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300' : 'bg-muted text-muted-foreground'}`}>
                                            {term.is_active ? 'Active' : 'Inactive'}
                                        </span>
                                        {canManageTerms && (
                                            <>
                                                <button type="button" onClick={() => openEditTerm(term)} aria-label={`Edit ${term.name}`} className="rounded-md p-2 text-muted-foreground transition hover:bg-muted hover:text-foreground">
                                                    <Pencil className="size-4" />
                                                </button>
                                                <button type="button" onClick={() => void removeTerm(term)} disabled={term.sections_count > 0} title={term.sections_count ? 'Remove sections before deleting this term' : 'Delete term'} aria-label={`Delete ${term.name}`} className="rounded-md p-2 text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive disabled:cursor-not-allowed disabled:opacity-40">
                                                    <Trash2 className="size-4" />
                                                </button>
                                            </>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </section>

                <section className="rounded-xl border bg-card shadow-sm">
                    <div className="border-b p-5">
                        <h2 className="font-semibold">Published sections</h2>
                    </div>
                    {sections.length === 0 ? (
                        <p className="p-6 text-sm text-muted-foreground">No course sections published yet.</p>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[720px] text-left text-sm">
                                <thead className="border-b bg-muted/50 text-muted-foreground">
                                    <tr>
                                        <th className="px-5 py-3 font-medium">Course / term</th>
                                        <th className="px-5 py-3 font-medium">Teacher</th>
                                        <th className="px-5 py-3 font-medium">Format &amp; schedule</th>
                                        <th className="px-5 py-3 font-medium">Enrollment</th>
                                        {canManageSections && <th className="px-5 py-3 text-right font-medium">Actions</th>}
                                    </tr>
                                </thead>
                                <tbody className="divide-y">
                                    {sections.map((section) => (
                                        <tr key={section.id} className="hover:bg-muted/30">
                                            <td className="px-5 py-3">
                                                <p className="font-medium">{sectionCourseName(section)}{section.section_name ? ` · ${section.section_name}` : ''}</p>
                                                <p className="text-xs text-muted-foreground">{section.academic_term?.name ?? 'Term unavailable'}</p>
                                            </td>
                                            <td className="px-5 py-3">{section.teacher ? `${section.teacher.first_name} ${section.teacher.last_name}` : 'Unassigned'}</td>
                                            <td className="px-5 py-3">
                                                <p className="capitalize">{section.delivery_mode.replace('_', ' ')}</p>
                                                {section.schedule_days?.length ? (
                                                    <p className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                                                        <Clock3 className="size-3" />
                                                        {section.schedule_days.map((day) => day.toUpperCase()).join(', ')} · {section.start_time?.slice(0, 5)}–{section.end_time?.slice(0, 5)}
                                                    </p>
                                                ) : <p className="text-xs text-muted-foreground">Self-paced</p>}
                                            </td>
                                            <td className="px-5 py-3">{section.enrolled_count}{section.max_capacity ? ` / ${section.max_capacity}` : ''}</td>
                                            {canManageSections && (
                                                <td className="px-5 py-3 text-right">
                                                    <div className="inline-flex items-center gap-1">
                                                        <button type="button" onClick={() => openEditSection(section)} aria-label={`Edit ${sectionCourseName(section)}`} className="rounded-md p-2 text-muted-foreground transition hover:bg-muted hover:text-foreground">
                                                            <Pencil className="size-4" />
                                                        </button>
                                                        <button type="button" onClick={() => void removeSection(section)} disabled={section.enrolled_count > 0 || section.waitlist_count > 0} title={section.enrolled_count || section.waitlist_count ? 'Sections with enrolled or waitlisted students cannot be deleted' : 'Delete section'} aria-label={`Delete ${sectionCourseName(section)}`} className="rounded-md p-2 text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive disabled:cursor-not-allowed disabled:opacity-40">
                                                            <Trash2 className="size-4" />
                                                        </button>
                                                    </div>
                                                </td>
                                            )}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>
            </div>
        </AppLayout>
    );
}

const inputClass = 'h-9 w-full rounded-md border bg-background px-3 text-sm outline-none ring-offset-background focus:ring-2 focus:ring-ring';
const primaryButton = 'inline-flex h-9 items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50';

function Field({
    label,
    error,
    children,
}: {
    label: string;
    error?: string;
    children: ReactNode;
}) {
    return (
        <div className="grid gap-2">
            <label className="grid gap-2">
                <span className="text-sm font-medium">{label}</span>
                {children}
            </label>
            {error && <p className="text-xs text-destructive">{error}</p>}
        </div>
    );
}
