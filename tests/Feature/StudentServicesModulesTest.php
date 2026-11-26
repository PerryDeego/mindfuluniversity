<?php

namespace Tests\Feature;

use App\Enums\TenantPermission;
use App\Models\AcademicTerm;
use App\Models\Course;
use App\Models\CourseSection;
use App\Models\Enrollment;
use App\Models\Student;
use App\Models\Teacher;
use App\Models\TenantRole;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class StudentServicesModulesTest extends TestCase
{
    use RefreshDatabase;

    public function test_student_can_manage_own_records_and_services_with_cross_tenant_isolation(): void
    {
        $admin = User::factory()->create();
        $tenantId = $admin->tenant_id;
        [$studentAccount, $student] = $this->createStudent($tenantId, 'Riley');
        [, $otherStudent] = $this->createStudent($tenantId, 'Jordan');

        $foreignAdmin = User::factory()->create();
        [, $foreignStudent] = $this->createStudent($foreignAdmin->tenant_id, 'Foreign');

        [$teacherAccount, $teacher] = $this->createTeacher($tenantId);
        $course = Course::create([
            'tenant_id' => $tenantId,
            'course_name' => 'Biology',
            'teacher_id' => $teacher->teacher_id,
            'credit_hours' => 4,
        ]);
        $section = $this->createSection($tenantId, $course, 'Fall', $teacher->teacher_id);
        Enrollment::create([
            'tenant_id' => $tenantId,
            'student_id' => $student->student_id,
            'course_id' => $course->course_id,
            'course_section_id' => $section->id,
            'enrollment_date' => '2026-09-01',
            'enrollment_status' => 'enrolled',
        ]);

        DB::table('student_holds')->insert([
            $this->holdRow($tenantId, $student->student_id, 'Library hold'),
            $this->holdRow($tenantId, $otherStudent->student_id, 'Other hold'),
            $this->holdRow($foreignAdmin->tenant_id, $foreignStudent->student_id, 'Foreign hold'),
        ]);

        DB::table('student_document_requests')->insert([
            $this->documentRow($tenantId, $student->student_id, 'Enrollment verification'),
            $this->documentRow($tenantId, $otherStudent->student_id, 'Other document'),
            $this->documentRow($foreignAdmin->tenant_id, $foreignStudent->student_id, 'Foreign document'),
        ]);

        DB::table('student_financial_awards')->insert([
            $this->awardRow($tenantId, $student->student_id, 'Merit scholarship'),
            $this->awardRow($tenantId, $otherStudent->student_id, 'Other award'),
            $this->awardRow($foreignAdmin->tenant_id, $foreignStudent->student_id, 'Foreign award'),
        ]);

        DB::table('student_payment_plans')->insert([
            $this->planRow($tenantId, $student->student_id, 'Semester plan'),
            $this->planRow($tenantId, $otherStudent->student_id, 'Other plan'),
            $this->planRow($foreignAdmin->tenant_id, $foreignStudent->student_id, 'Foreign plan'),
        ]);

        DB::table('student_support_requests')->insert([
            $this->supportRow($tenantId, $student->student_id, 'IT ticket'),
            $this->supportRow($tenantId, $otherStudent->student_id, 'Other ticket'),
            $this->supportRow($foreignAdmin->tenant_id, $foreignStudent->student_id, 'Foreign ticket'),
        ]);

        DB::table('student_advising_requests')->insert([
            $this->advisingRow($tenantId, $student->student_id, 'Degree audit'),
            $this->advisingRow($tenantId, $otherStudent->student_id, 'Other advising'),
            $this->advisingRow($foreignAdmin->tenant_id, $foreignStudent->student_id, 'Foreign advising'),
        ]);

        DB::table('student_attendance')->insert([
            $this->attendanceRow($tenantId, $student->student_id, $section->id, '2026-10-01', 'present'),
            $this->attendanceRow($tenantId, $otherStudent->student_id, $section->id, '2026-10-01', 'absent'),
        ]);

        $ownMessageId = DB::table('student_messages')->insertGetId(
            $this->messageRow($tenantId, $student->student_id, $admin->id, 'Welcome Riley'),
        );
        $otherMessageId = DB::table('student_messages')->insertGetId(
            $this->messageRow($tenantId, $otherStudent->student_id, $admin->id, 'Welcome Jordan'),
        );
        DB::table('student_messages')->insert(
            $this->messageRow($foreignAdmin->tenant_id, $foreignStudent->student_id, $foreignAdmin->id, 'Foreign message'),
        );

        DB::table('campus_posts')->insert([
            $this->campusPostRow($tenantId, $admin->id, 'Tenant announcement'),
            $this->campusPostRow($foreignAdmin->tenant_id, $foreignAdmin->id, 'Foreign announcement'),
        ]);

        DB::table('student_invoices')->insert([
            'tenant_id' => $tenantId,
            'student_id' => $student->student_id,
            'invoice_number' => 'INV-Riley-1',
            'description' => Crypt::encryptString('Tuition balance'),
            'amount_cents' => 50000,
            'due_at' => now()->addDays(7)->toDateString(),
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $this->actingAs($studentAccount)
            ->get('/dashboard')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('auth.is_student', true)
                ->where('auth.is_teacher', false)
                ->where('auth.role_name', 'Student')
                ->where('auth.student_action_items.holds', 1)
                ->where('auth.student_action_items.bills', 1)
                ->where('auth.student_action_items.documents', 1)
                ->where('auth.student_action_items.messages', 1)
                ->where('auth.student_action_items.total', 4),
            );

        $this->actingAs($studentAccount)
            ->get(route('student.records'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('student-portal/records')
                ->where('student.first_name', 'Riley')
                ->where('holds', fn ($holds) => count($holds) === 1)
                ->where('holds.0.title', 'Library hold')
                ->where('documents', fn ($documents) => count($documents) === 1)
                ->where('documents.0.type', 'Enrollment verification'),
            );

        $this->actingAs($studentAccount)
            ->get(route('student.schedule'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('student-portal/schedule')
                ->where('timetable.0.course', 'Biology')
                ->where('attendance', fn ($attendance) => count($attendance) === 1)
                ->where('attendance.0.status', 'present'),
            );

        $this->actingAs($studentAccount)
            ->get(route('student.support'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('student-portal/support')
                ->where('supportRequests', fn ($requests) => count($requests) === 1)
                ->where('supportRequests.0.subject', 'IT ticket')
                ->where('advisingRequests', fn ($requests) => count($requests) === 1)
                ->where('advisingRequests.0.topic', 'Degree audit'),
            );

        $this->actingAs($studentAccount)
            ->get(route('student.messages'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('student-portal/messages')
                ->where('messages', fn ($messages) => count($messages) === 1)
                ->where('messages.0.title', 'Welcome Riley')
                ->where('announcements', fn ($posts) => count($posts) === 1)
                ->where('announcements.0.title', 'Tenant announcement'),
            );

        $this->actingAs($studentAccount)
            ->get(route('student.tuition'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('financialAid', fn ($awards) => count($awards) === 1)
                ->where('financialAid.0.title', 'Merit scholarship')
                ->where('paymentPlans', fn ($plans) => count($plans) === 1)
                ->where('paymentPlans.0.title', 'Semester plan'),
            );

        $this->actingAs($studentAccount)
            ->patch(route('student.records.update'), [
                'first_name' => 'Riley',
                'last_name' => 'Student',
                'preferred_name' => 'R.J.',
                'phone' => '555-0100',
            ])
            ->assertSessionHasNoErrors();
        $this->assertSame('555-0100', $student->fresh()->phone);

        $this->actingAs($studentAccount)
            ->post(route('student.records.documents.store'), [
                'document_type' => 'Official transcript',
                'purpose' => 'Transfer application',
            ])
            ->assertSessionHasNoErrors();
        $this->assertDatabaseHas('student_document_requests', [
            'tenant_id' => $tenantId,
            'student_id' => $student->student_id,
            'document_type' => 'Official transcript',
        ]);

        $this->actingAs($studentAccount)
            ->post(route('student.support.store'), [
                'category' => 'Library',
                'subject' => 'Book renewal',
                'details' => 'Please renew my reserve book.',
            ])
            ->assertSessionHasNoErrors();
        $this->assertDatabaseHas('student_support_requests', [
            'tenant_id' => $tenantId,
            'student_id' => $student->student_id,
            'subject' => 'Book renewal',
        ]);

        $this->actingAs($studentAccount)
            ->post(route('student.support.advising.store'), [
                'advisor_teacher_id' => $teacher->teacher_id,
                'topic' => 'Course load',
                'message' => 'Can I take five classes?',
                'preferred_at' => now()->addWeek()->toDateString(),
            ])
            ->assertSessionHasNoErrors();
        $this->assertDatabaseHas('student_advising_requests', [
            'tenant_id' => $tenantId,
            'student_id' => $student->student_id,
            'topic' => 'Course load',
            'advisor_teacher_id' => $teacher->teacher_id,
        ]);

        $this->actingAs($studentAccount)
            ->patch(route('student.messages.read', $ownMessageId))
            ->assertSessionHasNoErrors();
        $this->assertNotNull(DB::table('student_messages')->where('id', $ownMessageId)->value('read_at'));

        $this->actingAs($studentAccount)
            ->patch(route('student.messages.read', $otherMessageId))
            ->assertNotFound();
    }

    public function test_teacher_can_manage_owned_academic_services_but_not_financial_data(): void
    {
        $admin = User::factory()->create();
        $tenantId = $admin->tenant_id;
        [$teacherAccount, $teacher] = $this->createTeacher($tenantId);
        [, $student] = $this->createStudent($tenantId, 'Casey');
        [, $untaughtStudent] = $this->createStudent($tenantId, 'Morgan');

        $course = Course::create([
            'tenant_id' => $tenantId,
            'course_name' => 'Physics',
            'teacher_id' => $teacher->teacher_id,
            'credit_hours' => 4,
        ]);
        $section = $this->createSection($tenantId, $course, 'Fall', $teacher->teacher_id);
        Enrollment::create([
            'tenant_id' => $tenantId,
            'student_id' => $student->student_id,
            'course_id' => $course->course_id,
            'course_section_id' => $section->id,
            'enrollment_status' => 'enrolled',
        ]);

        // Another teacher's section must not be usable by this teacher.
        [, $otherTeacher] = $this->createTeacher($tenantId);
        $otherCourse = Course::create([
            'tenant_id' => $tenantId,
            'course_name' => 'Chemistry',
            'teacher_id' => $otherTeacher->teacher_id,
            'credit_hours' => 3,
        ]);
        $otherSection = $this->createSection($tenantId, $otherCourse, 'Spring', $otherTeacher->teacher_id);

        DB::table('student_financial_awards')->insert($this->awardRow($tenantId, $student->student_id, 'Secret award'));
        DB::table('student_payment_plans')->insert($this->planRow($tenantId, $student->student_id, 'Secret plan'));

        $this->actingAs($teacherAccount)
            ->get('/dashboard')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('auth.role_name', 'Teacher')
                ->where('auth.is_student', false)
                ->where('auth.is_teacher', true)
                ->where('auth.student_action_items.total', 0),
            );

        $this->actingAs($teacherAccount)
            ->get(route('students.services', $student->student_id))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('student/services')
                ->where('student.id', $student->student_id)
                ->has('awards', 0)
                ->has('plans', 0),
            );

        $this->actingAs($teacherAccount)
            ->post(route('students.holds.store', $student->student_id), [
                'type' => 'Administrative',
                'title' => 'Missing form',
                'severity' => 'warning',
            ])
            ->assertForbidden();
        $holdId = DB::table('student_holds')->insertGetId(
            $this->holdRow($tenantId, $student->student_id, 'Missing form'),
        );

        $this->actingAs($teacherAccount)
            ->patch(route('students.holds.resolve', [$student->student_id, $holdId]))
            ->assertForbidden();
        $this->actingAs($admin)
            ->patch(route('students.holds.resolve', [$student->student_id, $holdId]))
            ->assertSessionHasNoErrors();
        $this->assertNotNull(DB::table('student_holds')->where('id', $holdId)->value('resolved_at'));

        $this->actingAs($teacherAccount)
            ->post(route('students.attendance.store', $student->student_id), [
                'course_section_id' => $section->id,
                'recorded_on' => '2026-10-02',
                'status' => 'late',
                'minutes_late' => 10,
            ])
            ->assertSessionHasNoErrors();
        $this->assertDatabaseHas('student_attendance', [
            'tenant_id' => $tenantId,
            'student_id' => $student->student_id,
            'course_section_id' => $section->id,
            'status' => 'late',
        ]);

        $this->actingAs($teacherAccount)
            ->post(route('students.attendance.store', $student->student_id), [
                'course_section_id' => $otherSection->id,
                'recorded_on' => '2026-10-03',
                'status' => 'present',
            ])
            ->assertForbidden();

        $supportId = DB::table('student_support_requests')->insertGetId(
            $this->supportRow($tenantId, $student->student_id, 'IT helpdesk'),
        );
        $this->actingAs($teacherAccount)
            ->patch(route('students.support.update', [$student->student_id, $supportId]), [
                'status' => 'resolved',
                'response' => 'Password reset.',
            ])
            ->assertSessionHasNoErrors();
        $this->assertSame('resolved', DB::table('student_support_requests')->where('id', $supportId)->value('status'));

        $advisingId = DB::table('student_advising_requests')->insertGetId(
            $this->advisingRow($tenantId, $student->student_id, 'Schedule review'),
        );
        $this->actingAs($teacherAccount)
            ->patch(route('students.advising.update', [$student->student_id, $advisingId]), [
                'advisor_teacher_id' => $teacher->teacher_id,
                'scheduled_at' => '2026-11-30 10:00:00',
                'status' => 'scheduled',
            ])
            ->assertSessionHasNoErrors();
        $this->assertSame('scheduled', DB::table('student_advising_requests')->where('id', $advisingId)->value('status'));

        $this->actingAs($teacherAccount)
            ->post(route('messages.store'), [
                'student_id' => $student->student_id,
                'title' => 'Review notes',
                'body' => 'See you after class.',
            ])
            ->assertSessionHasNoErrors();
        $this->assertDatabaseHas('student_messages', [
            'tenant_id' => $tenantId,
            'student_id' => $student->student_id,
            'title' => 'Review notes',
        ]);

        $this->actingAs($teacherAccount)
            ->post(route('messages.store'), [
                'student_id' => $untaughtStudent->student_id,
                'title' => 'Not your student',
                'body' => 'Should be rejected.',
            ])
            ->assertForbidden();

        $this->actingAs($teacherAccount)
            ->post(route('students.awards.store', $student->student_id), [
                'award_type' => 'grant',
                'title' => 'Nope',
                'status' => 'approved',
                'amount' => '100.00',
            ])
            ->assertForbidden();
        $this->actingAs($teacherAccount)
            ->post(route('students.payment-plans.store', $student->student_id), [
                'title' => 'Nope',
                'status' => 'active',
                'total' => '100.00',
                'installments_count' => 1,
            ])
            ->assertForbidden();
        $this->actingAs($teacherAccount)
            ->post(route('student.tuition.payments.store', 1), ['amount' => '1.00'])
            ->assertForbidden();
    }

    public function test_partial_permission_routes_follow_all_semantics(): void
    {
        $tenantId = User::factory()->create()->tenant_id;

        $assignmentsReader = $this->linkedUserWithPermissions($tenantId, 'Assignments reader', [
            TenantPermission::ViewAssignments,
        ]);
        $this->actingAs($assignmentsReader)->get(route('student.coursework'))->assertOk();
        $this->actingAs($assignmentsReader)
            ->post(route('assignments.submit', 1), ['response' => 'Nope'])
            ->assertForbidden();

        $campusReader = $this->userWithPermissions($tenantId, 'Campus reader', [
            TenantPermission::ViewCommunications,
        ]);
        $this->actingAs($campusReader)->get(route('campus.index'))->assertOk();
        $this->actingAs($campusReader)
            ->post(route('campus.store'), [
                'type' => 'announcement',
                'title' => 'Nope',
                'body' => 'Nope',
            ])
            ->assertForbidden();

        $sectionHalf = $this->userWithPermissions($tenantId, 'Section half', [TenantPermission::ManageSections]);
        $sectionFull = $this->userWithPermissions($tenantId, 'Section full', [
            TenantPermission::ManageSections,
            TenantPermission::ManageTerms,
        ]);
        $this->actingAs($sectionHalf)->get(route('academic-sections.index'))->assertForbidden();
        $this->actingAs($sectionFull)->get(route('academic-sections.index'))->assertOk();

        $userHalf = $this->userWithPermissions($tenantId, 'User half', [TenantPermission::ManageUsers]);
        $userFull = $this->userWithPermissions($tenantId, 'User full', [
            TenantPermission::ManageUsers,
            TenantPermission::ManageRoles,
        ]);
        $this->actingAs($userHalf)->get(route('users.index'))->assertForbidden();
        $this->actingAs($userFull)->get(route('users.index'))->assertOk();

        $gradeHalf = $this->userWithPermissions($tenantId, 'Grade half', [TenantPermission::ManageAssignments]);
        $gradeFull = $this->userWithPermissions($tenantId, 'Grade full', [
            TenantPermission::ManageAssignments,
            TenantPermission::ManageGrades,
        ]);
        $this->actingAs($gradeHalf)->get(route('gradebook.index'))->assertForbidden();
        $this->actingAs($gradeFull)->get(route('gradebook.index'))->assertOk();

        $progressOther = $this->userWithPermissions($tenantId, 'Progress other', [TenantPermission::ViewEnrollments]);
        $progressAllowed = $this->userWithPermissions($tenantId, 'Progress allowed', [TenantPermission::UpdateLessonProgress]);
        $this->actingAs($progressOther)
            ->patch('/my-classes/999999/lessons/999999/progress', ['completed' => true])
            ->assertForbidden();
        $this->actingAs($progressAllowed)
            ->patch('/my-classes/999999/lessons/999999/progress', ['completed' => true])
            ->assertNotFound();

        $tuitionReader = $this->linkedUserWithPermissions($tenantId, 'Tuition reader', [TenantPermission::ViewTuition]);
        $this->actingAs($tuitionReader)
            ->get(route('student.tuition'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->has('financialAid', 0)
                ->has('paymentPlans', 0),
            );
    }

    public function test_canonical_role_name_activates_student_navigation_without_a_profile_row(): void
    {
        $tenantId = User::factory()->create()->tenant_id;
        $studentRole = TenantRole::query()
            ->where('tenant_id', $tenantId)
            ->where('name', 'Student')
            ->first() ?? TenantRole::createStudent($tenantId);
        $account = User::factory()->create(['tenant_id' => $tenantId]);
        $account->update(['tenant_role_id' => $studentRole->id]);

        $this->assertFalse(Student::query()->where('user_id', $account->id)->exists());

        $this->actingAs($account)
            ->get('/dashboard')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('auth.is_student', true)
                ->where('auth.is_teacher', false)
                ->where('auth.role_name', 'Student'),
            );
    }

    public function test_assigning_a_canonical_role_creates_the_linked_profile(): void
    {
        $admin = User::factory()->create();
        $tenantId = $admin->tenant_id;
        $studentRole = TenantRole::createStudent($tenantId);
        $teacherRole = TenantRole::createTeacher($tenantId);
        $studentAccount = User::factory()->create(['tenant_id' => $tenantId]);
        $teacherAccount = User::factory()->create(['tenant_id' => $tenantId]);

        $this->actingAs($admin)
            ->patch(route('users.role.update', $studentAccount->id), ['tenant_role_id' => $studentRole->id])
            ->assertRedirect()
            ->assertSessionHasNoErrors();
        $this->actingAs($admin)
            ->patch(route('users.role.update', $teacherAccount->id), ['tenant_role_id' => $teacherRole->id])
            ->assertRedirect()
            ->assertSessionHasNoErrors();

        $this->assertDatabaseHas('students', [
            'tenant_id' => $tenantId,
            'user_id' => $studentAccount->id,
            'first_name' => explode(' ', $studentAccount->name)[0],
        ]);
        $this->assertDatabaseHas('teachers', [
            'tenant_id' => $tenantId,
            'user_id' => $teacherAccount->id,
            'first_name' => explode(' ', $teacherAccount->name)[0],
        ]);
    }

    public function test_academic_sections_page_renders_sections_with_missing_related_records(): void
    {
        $admin = User::factory()->create();
        $tenantId = $admin->tenant_id;
        $term = AcademicTerm::create([
            'tenant_id' => $tenantId,
            'name' => 'Orphan term',
            'start_date' => '2026-09-01',
            'end_date' => '2026-12-20',
            'is_active' => true,
        ]);
        CourseSection::create([
            'tenant_id' => $tenantId,
            'course_id' => 999999,
            'academic_term_id' => $term->id,
            'teacher_id' => 999999,
            'section_name' => 'Legacy',
            'delivery_mode' => 'in_person',
        ]);

        $this->actingAs($admin)
            ->get(route('academic-sections.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('academic-sections/index')
                ->has('sections', 1)
                ->where('sections.0.course_id', 999999)
                ->where('sections.0.course', null)
                ->where('sections.0.teacher', null),
            );
    }

    public function test_student_account_without_profile_is_linked_and_every_module_opens(): void
    {
        $tenantId = User::factory()->create()->tenant_id;
        $studentRole = TenantRole::createStudent($tenantId);
        $account = User::factory()->create([
            'tenant_id' => $tenantId,
            'name' => 'Rowan',
        ]);
        $account->update(['tenant_role_id' => $studentRole->id]);

        $this->assertDatabaseMissing('students', [
            'tenant_id' => $tenantId,
            'user_id' => $account->id,
        ]);

        $modules = [
            'catalog.index' => 'student-portal/catalog',
            'my-classes.index' => 'student-portal/my-classes',
            'student-center.index' => 'student-portal/experience',
            'student.coursework' => 'student-portal/coursework',
            'student.schedule' => 'student-portal/schedule',
            'student.records' => 'student-portal/records',
            'student.tuition' => 'student-portal/tuition',
            'student.progress' => 'student-portal/progress',
            'student.transcript' => 'student-portal/transcript',
            'student.support' => 'student-portal/support',
            'student.messages' => 'student-portal/messages',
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

        $this->assertDatabaseHas('students', [
            'tenant_id' => $tenantId,
            'user_id' => $account->id,
            'first_name' => 'Rowan',
            'last_name' => 'Account',
        ]);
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

    /** @return array{0: User, 1: Teacher} */
    private function createTeacher(int $tenantId): array
    {
        $account = User::factory()->create(['tenant_id' => $tenantId]);
        $teacherRole = TenantRole::query()
            ->where('tenant_id', $tenantId)
            ->where('name', 'Teacher')
            ->first() ?? TenantRole::createTeacher($tenantId);
        $account->update(['tenant_role_id' => $teacherRole->id]);
        $teacher = Teacher::create([
            'tenant_id' => $tenantId,
            'user_id' => $account->id,
            'first_name' => 'Jamie',
            'last_name' => 'Teacher',
            'subject' => 'Science',
        ]);

        return [$account, $teacher];
    }

    private function createSection(int $tenantId, Course $course, string $termName, int $teacherId): CourseSection
    {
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

    /**
     * @param  array<int, TenantPermission>  $permissions
     */
    private function userWithPermissions(int $tenantId, string $roleName, array $permissions): User
    {
        $role = TenantRole::create([
            'tenant_id' => $tenantId,
            'name' => $roleName,
            'is_system' => false,
        ]);
        $role->permissions()->createMany(array_map(
            fn (TenantPermission $permission) => ['permission' => $permission->value],
            $permissions,
        ));

        $user = User::factory()->create(['tenant_id' => $tenantId]);
        $user->update(['tenant_role_id' => $role->id]);

        return $user;
    }

    /**
     * @param  array<int, TenantPermission>  $permissions
     */
    private function linkedUserWithPermissions(int $tenantId, string $roleName, array $permissions): User
    {
        [$account] = $this->createStudent($tenantId, 'Linked');
        $role = TenantRole::create([
            'tenant_id' => $tenantId,
            'name' => $roleName,
            'is_system' => false,
        ]);
        $role->permissions()->createMany(array_map(
            fn (TenantPermission $permission) => ['permission' => $permission->value],
            $permissions,
        ));
        $account->update(['tenant_role_id' => $role->id]);

        return $account;
    }

    /** @return array<string, mixed> */
    private function holdRow(int $tenantId, int $studentId, string $title): array
    {
        return [
            'tenant_id' => $tenantId,
            'student_id' => $studentId,
            'type' => 'Administrative',
            'title' => $title,
            'severity' => 'warning',
            'created_at' => now(),
            'updated_at' => now(),
        ];
    }

    /** @return array<string, mixed> */
    private function documentRow(int $tenantId, int $studentId, string $type): array
    {
        return [
            'tenant_id' => $tenantId,
            'student_id' => $studentId,
            'document_type' => $type,
            'status' => 'requested',
            'requested_at' => now(),
            'created_at' => now(),
            'updated_at' => now(),
        ];
    }

    /** @return array<string, mixed> */
    private function awardRow(int $tenantId, int $studentId, string $title): array
    {
        return [
            'tenant_id' => $tenantId,
            'student_id' => $studentId,
            'award_type' => 'scholarship',
            'title' => $title,
            'status' => 'approved',
            'amount_cents' => 250000,
            'created_at' => now(),
            'updated_at' => now(),
        ];
    }

    /** @return array<string, mixed> */
    private function planRow(int $tenantId, int $studentId, string $title): array
    {
        return [
            'tenant_id' => $tenantId,
            'student_id' => $studentId,
            'title' => $title,
            'status' => 'active',
            'total_cents' => 300000,
            'installment_cents' => 100000,
            'installments_count' => 3,
            'created_at' => now(),
            'updated_at' => now(),
        ];
    }

    /** @return array<string, mixed> */
    private function supportRow(int $tenantId, int $studentId, string $subject): array
    {
        return [
            'tenant_id' => $tenantId,
            'student_id' => $studentId,
            'category' => 'IT helpdesk',
            'subject' => $subject,
            'details' => 'Please help.',
            'status' => 'open',
            'created_at' => now(),
            'updated_at' => now(),
        ];
    }

    /** @return array<string, mixed> */
    private function advisingRow(int $tenantId, int $studentId, string $topic): array
    {
        return [
            'tenant_id' => $tenantId,
            'student_id' => $studentId,
            'topic' => $topic,
            'message' => 'I would like to meet.',
            'status' => 'requested',
            'created_at' => now(),
            'updated_at' => now(),
        ];
    }

    /** @return array<string, mixed> */
    private function attendanceRow(int $tenantId, int $studentId, int $sectionId, string $date, string $status): array
    {
        return [
            'tenant_id' => $tenantId,
            'student_id' => $studentId,
            'course_section_id' => $sectionId,
            'recorded_on' => $date,
            'status' => $status,
            'created_at' => now(),
            'updated_at' => now(),
        ];
    }

    /** @return array<string, mixed> */
    private function messageRow(int $tenantId, int $studentId, int $createdBy, string $title): array
    {
        return [
            'tenant_id' => $tenantId,
            'student_id' => $studentId,
            'created_by' => $createdBy,
            'title' => $title,
            'body' => 'This is an important update.',
            'published_at' => now()->subDay(),
            'created_at' => now(),
            'updated_at' => now(),
        ];
    }

    /** @return array<string, mixed> */
    private function campusPostRow(int $tenantId, int $createdBy, string $title): array
    {
        return [
            'tenant_id' => $tenantId,
            'created_by' => $createdBy,
            'type' => 'announcement',
            'title' => $title,
            'body' => 'Campus update.',
            'published_at' => now()->subDay(),
            'created_at' => now(),
            'updated_at' => now(),
        ];
    }
}
