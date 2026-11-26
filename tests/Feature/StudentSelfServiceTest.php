<?php

namespace Tests\Feature;

use App\Models\AcademicTerm;
use App\Models\Course;
use App\Models\CourseSection;
use App\Models\Enrollment;
use App\Models\Student;
use App\Models\Teacher;
use App\Models\TenantRole;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class StudentSelfServiceTest extends TestCase
{
    use RefreshDatabase;

    public function test_student_progress_and_coursework_are_scoped_to_the_students_tenant(): void
    {
        Storage::fake('local');
        $admin = User::factory()->create();
        [$studentAccount, $student] = $this->createStudent($admin->tenant_id, 'Avery');
        $teacherAccount = User::factory()->create(['tenant_id' => $admin->tenant_id]);
        $teacherAccount->update(['tenant_role_id' => TenantRole::createTeacher($admin->tenant_id)->id]);
        $teacher = Teacher::create([
            'tenant_id' => $admin->tenant_id,
            'user_id' => $teacherAccount->id,
            'first_name' => 'Jordan',
            'last_name' => 'Lee',
            'subject' => 'Science',
        ]);
        $course = Course::create([
            'tenant_id' => $admin->tenant_id,
            'course_name' => 'Biology',
            'teacher_id' => $teacher->teacher_id,
            'credit_hours' => 4,
        ]);
        $section = $this->createSection($admin->tenant_id, $course, 'Fall Term', $teacher->teacher_id);
        Enrollment::create([
            'tenant_id' => $admin->tenant_id,
            'student_id' => $student->student_id,
            'course_id' => $course->course_id,
            'course_section_id' => $section->id,
            'enrollment_date' => '2026-09-01',
            'enrollment_status' => 'enrolled',
        ]);
        $completedCourse = Course::create([
            'tenant_id' => $admin->tenant_id,
            'course_name' => 'Chemistry',
            'teacher_id' => $teacher->teacher_id,
            'credit_hours' => 3,
        ]);
        $completedSection = $this->createSection($admin->tenant_id, $completedCourse, 'Spring Term', $teacher->teacher_id);
        Enrollment::create([
            'tenant_id' => $admin->tenant_id,
            'student_id' => $student->student_id,
            'course_id' => $completedCourse->course_id,
            'course_section_id' => $completedSection->id,
            'enrollment_date' => '2026-06-01',
            'enrollment_status' => 'completed',
        ]);
        $assignmentId = DB::table('assignments')->insertGetId([
            'tenant_id' => $admin->tenant_id,
            'course_section_id' => $section->id,
            'created_by' => $teacherAccount->id,
            'title' => 'Lab report',
            'description' => 'Submit your results.',
            'points_possible' => 100,
            'weight_percent' => 100,
            'created_at' => now(),
            'updated_at' => now(),
        ]);
        DB::table('assignment_submissions')->insert([
            'tenant_id' => $admin->tenant_id,
            'assignment_id' => $assignmentId,
            'student_id' => $student->student_id,
            'response' => Crypt::encryptString('Lab results'),
            'score' => 90,
            'submitted_at' => now(),
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        // A second school has a student, course and assignment with the same shape.
        $foreignAdmin = User::factory()->create();
        [, $foreignStudent] = $this->createStudent($foreignAdmin->tenant_id, 'Foreign');
        $foreignTeacherAccount = User::factory()->create(['tenant_id' => $foreignAdmin->tenant_id]);
        $foreignTeacher = Teacher::create([
            'tenant_id' => $foreignAdmin->tenant_id,
            'user_id' => $foreignTeacherAccount->id,
            'first_name' => 'Foreign',
            'last_name' => 'Teacher',
            'subject' => 'History',
        ]);
        $foreignCourse = Course::create([
            'tenant_id' => $foreignAdmin->tenant_id,
            'course_name' => 'Foreign History',
            'teacher_id' => $foreignTeacher->teacher_id,
            'credit_hours' => 3,
        ]);
        $foreignSection = $this->createSection(
            $foreignAdmin->tenant_id,
            $foreignCourse,
            'Foreign Term',
            $foreignTeacher->teacher_id,
        );
        Enrollment::create([
            'tenant_id' => $foreignAdmin->tenant_id,
            'student_id' => $foreignStudent->student_id,
            'course_id' => $foreignCourse->course_id,
            'course_section_id' => $foreignSection->id,
            'enrollment_status' => 'enrolled',
        ]);
        $foreignAssignmentId = DB::table('assignments')->insertGetId([
            'tenant_id' => $foreignAdmin->tenant_id,
            'course_section_id' => $foreignSection->id,
            'created_by' => $foreignAdmin->id,
            'title' => 'Foreign essay',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $this->actingAs($studentAccount)
            ->get(route('student.progress'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('student-portal/progress')
                ->where('summary.completed_courses', 1)
                ->where('summary.completed_credits', 3)
                ->where('summary.in_progress_courses', 1)
                ->where('courses.0.course', 'Biology')
                ->where('courses.0.average', 90)
                ->where('summary.gpa', 3.7)
                ->where('courses.0.letter', 'A-')
                ->where('courses', fn ($courses) => count($courses) === 2),
            );

        $this->actingAs($studentAccount)
            ->get(route('student.coursework'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('student-portal/coursework')
                ->where('assignments.0.title', 'Lab report')
                ->where('assignments.0.response', 'Lab results')
                ->where('assignments', fn ($assignments) => count($assignments) === 1),
            );

        $this->actingAs($studentAccount)
            ->post(route('assignments.submit', $foreignAssignmentId), [
                'response' => 'Should be rejected',
            ])
            ->assertNotFound();

        $this->actingAs($studentAccount)
            ->post(route('assignments.submit', $assignmentId), [
                'response' => 'Updated results',
                'file' => UploadedFile::fake()->createWithContent('results.txt', 'Results'),
            ])
            ->assertSessionHasNoErrors();

        $submission = DB::table('assignment_submissions')
            ->where('tenant_id', $admin->tenant_id)
            ->where('assignment_id', $assignmentId)
            ->where('student_id', $student->student_id)
            ->firstOrFail();
        $this->assertSame('Updated results', Crypt::decryptString($submission->response));
        Storage::disk('local')->assertExists($submission->file_path);
    }

    public function test_student_can_view_and_pay_only_their_own_tuition_in_their_tenant(): void
    {
        $admin = User::factory()->create();
        [$studentAccount, $student] = $this->createStudent($admin->tenant_id, 'Jamie');

        $invoiceId = DB::table('student_invoices')->insertGetId([
            'tenant_id' => $admin->tenant_id,
            'student_id' => $student->student_id,
            'invoice_number' => 'MU-202611-LOCAL001',
            'description' => Crypt::encryptString('Tuition'),
            'amount_cents' => 5000,
            'due_at' => '2026-12-01',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $foreignAdmin = User::factory()->create();
        [, $foreignStudent] = $this->createStudent($foreignAdmin->tenant_id, 'Foreign');
        $foreignInvoiceId = DB::table('student_invoices')->insertGetId([
            'tenant_id' => $foreignAdmin->tenant_id,
            'student_id' => $foreignStudent->student_id,
            'invoice_number' => 'MU-202611-FOREIGN01',
            'description' => Crypt::encryptString('Foreign tuition'),
            'amount_cents' => 9000,
            'created_at' => now(),
            'updated_at' => now(),
        ]);
        // Another student in the same tenant must not be visible either.
        [, $otherStudent] = $this->createStudent($admin->tenant_id, 'Other');
        $otherInvoiceId = DB::table('student_invoices')->insertGetId([
            'tenant_id' => $admin->tenant_id,
            'student_id' => $otherStudent->student_id,
            'invoice_number' => 'MU-202611-OTHER001',
            'description' => Crypt::encryptString('Other tuition'),
            'amount_cents' => 7000,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $this->actingAs($studentAccount)
            ->get(route('student.tuition'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('student-portal/tuition')
                ->where('summary.balance_cents', 5000)
                ->where('invoices.0.number', 'MU-202611-LOCAL001')
                ->where('invoices.0.description', 'Tuition')
                ->where('invoices', fn ($invoices) => count($invoices) === 1),
            );

        $this->actingAs($studentAccount)
            ->post(route('student.tuition.payments.store', $foreignInvoiceId), ['amount' => '10.00'])
            ->assertNotFound();
        $this->actingAs($studentAccount)
            ->post(route('student.tuition.payments.store', $otherInvoiceId), ['amount' => '10.00'])
            ->assertNotFound();
        $this->actingAs($studentAccount)
            ->post(route('student.tuition.payments.store', $invoiceId), ['amount' => '60.00'])
            ->assertSessionHasErrors('amount');

        $this->actingAs($studentAccount)
            ->post(route('student.tuition.payments.store', $invoiceId), [
                'amount' => '12.50',
                'reference' => 'receipt-1',
            ])
            ->assertSessionHasNoErrors();

        $payment = DB::table('student_payments')
            ->where('tenant_id', $admin->tenant_id)
            ->where('invoice_id', $invoiceId)
            ->firstOrFail();
        $this->assertSame(1250, (int) $payment->amount_cents);
        $this->assertSame('receipt-1', $payment->reference);
        $this->assertSame(0, (int) DB::table('student_payments')->where('invoice_id', $foreignInvoiceId)->sum('amount_cents'));

        $this->actingAs($studentAccount)
            ->get(route('student.tuition'))
            ->assertInertia(fn (Assert $page) => $page
                ->where('summary.paid_cents', 1250)
                ->where('summary.balance_cents', 3750)
                ->where('payments.0.invoice_number', 'MU-202611-LOCAL001'),
            );
    }

    public function test_teacher_without_tuition_permission_cannot_open_student_tuition(): void
    {
        $admin = User::factory()->create();
        $teacherAccount = User::factory()->create(['tenant_id' => $admin->tenant_id]);
        $teacherAccount->update(['tenant_role_id' => TenantRole::createTeacher($admin->tenant_id)->id]);

        $this->actingAs($teacherAccount)
            ->get(route('student.tuition'))
            ->assertForbidden();
        $this->actingAs($teacherAccount)
            ->post(route('student.tuition.payments.store', 1), ['amount' => '1.00'])
            ->assertForbidden();
    }

    public function test_student_with_linked_profile_can_access_all_student_modules(): void
    {
        $tenantId = User::factory()->create()->tenant_id;
        [, $student] = $this->createStudent($tenantId, 'Morgan');
        $account = $student->user;

        $modules = [
            'catalog.index' => 'student-portal/catalog',
            'my-classes.index' => 'student-portal/my-classes',
            'student-center.index' => 'student-portal/experience',
            'student.transcript' => 'student-portal/transcript',
            'student.progress' => 'student-portal/progress',
            'student.coursework' => 'student-portal/coursework',
            'student.tuition' => 'student-portal/tuition',
        ];

        foreach ($modules as $routeName => $component) {
            $this->actingAs($account)
                ->get(route($routeName))
                ->assertOk()
                ->assertInertia(fn (Assert $page) => $page
                    ->component($component)
                    ->where('auth.is_student', true),
                );
        }
    }

    public function test_teacher_can_view_student_academic_details_but_not_financial_data(): void
    {
        $admin = User::factory()->create();
        $teacherAccount = User::factory()->create(['tenant_id' => $admin->tenant_id]);
        $teacherAccount->update(['tenant_role_id' => TenantRole::createTeacher($admin->tenant_id)->id]);
        [$studentAccount, $student] = $this->createStudent($admin->tenant_id, 'Casey');

        $teacher = Teacher::create([
            'tenant_id' => $admin->tenant_id,
            'user_id' => $teacherAccount->id,
            'first_name' => 'Riley',
            'last_name' => 'Teacher',
            'subject' => 'Physics',
        ]);
        $course = Course::create([
            'tenant_id' => $admin->tenant_id,
            'course_name' => 'Physics',
            'teacher_id' => $teacher->teacher_id,
            'credit_hours' => 4,
        ]);
        $section = $this->createSection($admin->tenant_id, $course, 'Fall Term', $teacher->teacher_id);
        Enrollment::create([
            'tenant_id' => $admin->tenant_id,
            'student_id' => $student->student_id,
            'course_id' => $course->course_id,
            'course_section_id' => $section->id,
            'enrollment_status' => 'enrolled',
        ]);
        DB::table('assignments')->insert([
            'tenant_id' => $admin->tenant_id,
            'course_section_id' => $section->id,
            'created_by' => $teacherAccount->id,
            'title' => 'Motion lab',
            'points_possible' => 100,
            'weight_percent' => 100,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        // A teacher must not be able to inspect a student from another school.
        $foreignAdmin = User::factory()->create();
        [, $foreignStudent] = $this->createStudent($foreignAdmin->tenant_id, 'Foreign');

        $this->actingAs($teacherAccount)
            ->get(route('students.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('student/index'));

        $this->actingAs($teacherAccount)
            ->get(route('students.show', $student->student_id))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('student/show'));

        $this->actingAs($teacherAccount)
            ->get(route('students.progress', $student->student_id))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('student-portal/progress')
                ->where('is_staff_view', true)
                ->where('student.name', 'Casey Student')
                ->where('courses.0.course', 'Physics')
                ->missing('invoices')
                ->missing('payments'),
            );

        $this->actingAs($teacherAccount)
            ->get(route('students.coursework', $student->student_id))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('student-portal/coursework')
                ->where('is_staff_view', true)
                ->where('assignments.0.title', 'Motion lab')
                ->where('assignments.0.can_submit', false),
            );

        // Financial pages and payments stay blocked for teachers.
        $this->actingAs($teacherAccount)->get(route('student.tuition'))->assertForbidden();
        $this->actingAs($teacherAccount)->get(route('finance.index'))->assertForbidden();
        $this->actingAs($teacherAccount)
            ->post(route('assignments.submit', DB::table('assignments')->value('id')), ['response' => 'Nope'])
            ->assertForbidden();

        $this->actingAs($teacherAccount)
            ->get(route('students.progress', $foreignStudent->student_id))
            ->assertNotFound();
        $this->actingAs($teacherAccount)
            ->get(route('students.coursework', $foreignStudent->student_id))
            ->assertNotFound();

        // Self-service links resolve to an error for staff without a student profile.
        $this->actingAs($teacherAccount)
            ->get(route('student.progress'))
            ->assertRedirect(route('my-classes.index'));
    }

    /** @return array{0: User, 1: Student} */
    private function createStudent(int $tenantId, string $firstName): array
    {
        $account = User::factory()->create(['tenant_id' => $tenantId]);
        $studentRole = TenantRole::query()
            ->where('tenant_id', $tenantId)
            ->where('name', 'Student')
            ->first() ?? TenantRole::createStudent($tenantId);
        $account->update(['tenant_role_id' => $studentRole->id]);
        $student = Student::create([
            'tenant_id' => $tenantId,
            'user_id' => $account->id,
            'first_name' => $firstName,
            'last_name' => 'Student',
            'grade' => '12',
        ]);

        return [$account, $student];
    }

    private function createSection(int $tenantId, Course $course, string $termName, ?int $teacherId = null): CourseSection
    {
        if ($teacherId === null) {
            $teacherAccount = User::factory()->create(['tenant_id' => $tenantId]);
            $teacher = Teacher::create([
                'tenant_id' => $tenantId,
                'user_id' => $teacherAccount->id,
                'first_name' => 'Taylor',
                'last_name' => 'Teacher',
                'subject' => 'General',
            ]);
            $teacherId = $teacher->teacher_id;
        }

        $term = AcademicTerm::create([
            'tenant_id' => $tenantId,
            'name' => $termName,
            'start_date' => '2026-09-01',
            'end_date' => '2026-12-20',
            'is_active' => true,
        ]);

        return CourseSection::create([
            'tenant_id' => $tenantId,
            'course_id' => $course->course_id,
            'academic_term_id' => $term->id,
            'teacher_id' => $teacherId,
            'section_name' => 'A',
            'delivery_mode' => 'in_person',
            'schedule_days' => ['mon', 'wed'],
            'start_time' => '09:00',
            'end_time' => '10:00',
        ]);
    }
}
