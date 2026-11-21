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
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class StudentServicesTest extends TestCase
{
    use RefreshDatabase;

    public function test_student_can_submit_work_and_only_the_assigned_teacher_can_grade_it(): void
    {
        Storage::fake('local');
        $admin = User::factory()->create();
        $studentAccount = User::factory()->create(['tenant_id' => $admin->tenant_id]);
        $studentRole = TenantRole::createStudent($admin->tenant_id);
        $studentAccount->update(['tenant_role_id' => $studentRole->id]);
        $student = Student::create([
            'tenant_id' => $admin->tenant_id,
            'user_id' => $studentAccount->id,
            'first_name' => 'Taylor',
            'last_name' => 'Student',
            'grade' => '12',
        ]);
        $teacherAccount = User::factory()->create(['tenant_id' => $admin->tenant_id]);
        $teacherRole = TenantRole::createTeacher($admin->tenant_id);
        $teacherAccount->update(['tenant_role_id' => $teacherRole->id]);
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
        $term = AcademicTerm::create([
            'tenant_id' => $admin->tenant_id,
            'name' => 'Fall Term',
            'start_date' => '2026-09-01',
            'end_date' => '2026-12-20',
            'is_active' => true,
        ]);
        $section = CourseSection::create([
            'tenant_id' => $admin->tenant_id,
            'course_id' => $course->course_id,
            'academic_term_id' => $term->id,
            'teacher_id' => $teacher->teacher_id,
            'section_name' => 'A',
            'delivery_mode' => 'in_person',
            'schedule_days' => ['mon', 'wed'],
            'start_time' => '09:00',
            'end_time' => '10:00',
            'room_number' => 'A-204',
            'exam_dates' => ['2026-12-10'],
        ]);
        Enrollment::create([
            'tenant_id' => $admin->tenant_id,
            'student_id' => $student->student_id,
            'course_id' => $course->course_id,
            'course_section_id' => $section->id,
            'enrollment_date' => '2026-09-01',
            'enrollment_status' => 'enrolled',
        ]);
        $assignmentId = DB::table('assignments')->insertGetId([
            'tenant_id' => $admin->tenant_id,
            'course_section_id' => $section->id,
            'created_by' => $teacherAccount->id,
            'title' => 'Lab report',
            'description' => 'Submit your results.',
            'due_at' => now()->subDay(),
            'points_possible' => 100,
            'weight_percent' => 50,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $this->actingAs($studentAccount)
            ->get(route('student-center.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('student-portal/experience')
                ->where('schedule.0.room', 'A-204')
                ->where('schedule.0.exam_dates.0', '2026-12-10')
                ->where('assignments.0.title', 'Lab report')
                ->where('audit.required_credits', 120),
            );

        $this->actingAs($studentAccount)
            ->post(route('assignments.submit', $assignmentId), [
                'response' => 'The sample reacted as expected.',
                'file' => UploadedFile::fake()->createWithContent('lab.txt', 'Lab results'),
            ])
            ->assertSessionHasNoErrors();

        $submission = DB::table('assignment_submissions')
            ->where('tenant_id', $admin->tenant_id)
            ->where('assignment_id', $assignmentId)
            ->where('student_id', $student->student_id)
            ->firstOrFail();
        $this->assertSame('The sample reacted as expected.', Crypt::decryptString($submission->response));
        $this->assertStringNotContainsString('The sample reacted as expected.', $submission->response);
        Storage::disk('local')->assertExists($submission->file_path);

        $otherTeacherAccount = User::factory()->create(['tenant_id' => $admin->tenant_id]);
        $otherTeacherAccount->update(['tenant_role_id' => $teacherRole->id]);
        Teacher::create([
            'tenant_id' => $admin->tenant_id,
            'user_id' => $otherTeacherAccount->id,
            'first_name' => 'Casey',
            'last_name' => 'Morgan',
            'subject' => 'Math',
        ]);

        $this->actingAs($otherTeacherAccount)
            ->patch(route('gradebook.submissions.update', $submission->id), [
                'score' => 80,
                'teacher_feedback' => 'Good work.',
            ])
            ->assertForbidden();

        $this->actingAs($teacherAccount)
            ->patch(route('gradebook.submissions.update', $submission->id), [
                'score' => 80,
                'teacher_feedback' => 'Good work.',
            ])
            ->assertSessionHasNoErrors();

        $this->actingAs($studentAccount)
            ->get(route('student-center.index'))
            ->assertInertia(fn (Assert $page) => $page
                ->where('grades.0.average', 80)
                ->where('grades.0.letter', 'B-')
                ->where('audit.gpa', 2.7)
                ->where('assignments.0.feedback', 'Good work.'),
            );
    }

    public function test_finance_role_is_tenant_scoped_and_student_only_sees_own_invoice(): void
    {
        $admin = User::factory()->create();
        $studentAccount = User::factory()->create(['tenant_id' => $admin->tenant_id]);
        $studentRole = TenantRole::createStudent($admin->tenant_id);
        $studentAccount->update(['tenant_role_id' => $studentRole->id]);
        $student = Student::create([
            'tenant_id' => $admin->tenant_id,
            'user_id' => $studentAccount->id,
            'first_name' => 'Jamie',
            'last_name' => 'Student',
            'grade' => '11',
        ]);
        $financeAccount = User::factory()->create(['tenant_id' => $admin->tenant_id]);
        $financeRole = TenantRole::createFinance($admin->tenant_id);
        $financeAccount->update(['tenant_role_id' => $financeRole->id]);

        $this->actingAs($financeAccount)
            ->post(route('finance.invoices.store'), [
                'student_id' => $student->student_id,
                'description' => 'Tuition',
                'amount' => '50.00',
                'due_at' => '2026-12-01',
            ])
            ->assertSessionHasNoErrors();

        $invoice = DB::table('student_invoices')->where('tenant_id', $admin->tenant_id)->firstOrFail();
        $this->actingAs($financeAccount)
            ->post(route('finance.payments.store', $invoice->id), [
                'amount' => '12.50',
                'reference' => 'receipt-1',
            ])
            ->assertSessionHasNoErrors();

        $this->actingAs($financeAccount)
            ->get(route('finance.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('stats.billed_cents', 5000)
                ->where('stats.collected_cents', 1250)
                ->where('stats.outstanding_cents', 3750),
            );

        $this->actingAs($studentAccount)
            ->get(route('finance.index'))
            ->assertForbidden();
        $this->actingAs($studentAccount)
            ->get(route('student-center.index'))
            ->assertInertia(fn (Assert $page) => $page
                ->where('invoices.0.number', $invoice->invoice_number)
                ->where('invoices.0.paid_cents', 1250),
            );

        $foreignAdmin = User::factory()->create();
        $foreignStudent = Student::create([
            'tenant_id' => $foreignAdmin->tenant_id,
            'first_name' => 'Foreign',
            'last_name' => 'Student',
            'grade' => '12',
        ]);
        $this->actingAs($financeAccount)
            ->post(route('finance.invoices.store'), [
                'student_id' => $foreignStudent->student_id,
                'description' => 'Unauthorized invoice',
                'amount' => '20.00',
            ])
            ->assertSessionHasErrors('student_id');
    }
}
