<?php

use App\Http\Controllers\AcademicSetupController;
use App\Http\Controllers\AcademicStaffController;
use App\Http\Controllers\CampusController;
use App\Http\Controllers\CourseController;
use App\Http\Controllers\CourseModuleController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\EnrollmentController;
use App\Http\Controllers\FinanceController;
use App\Http\Controllers\GradingScaleController;
use App\Http\Controllers\ReportController;
use App\Http\Controllers\StudentController;
use App\Http\Controllers\StudentCourseworkController;
use App\Http\Controllers\StudentExperienceController;
use App\Http\Controllers\StudentMessageController;
use App\Http\Controllers\StudentPortalController;
use App\Http\Controllers\StudentProgressController;
use App\Http\Controllers\StudentRecordsController;
use App\Http\Controllers\StudentScheduleController;
use App\Http\Controllers\StudentServicesStaffController;
use App\Http\Controllers\StudentSupportController;
use App\Http\Controllers\StudentTuitionController;
use App\Http\Controllers\TeacherController;
use App\Http\Controllers\Teams\TeamInvitationController;
use App\Http\Controllers\TenantController;
use App\Http\Controllers\UserController;
use App\Http\Middleware\EnsureTeamMembership;
use Illuminate\Support\Facades\Route;

Route::inertia('/', 'welcome')->name('home');

Route::prefix('{current_team}')
    ->middleware(['auth', EnsureTeamMembership::class])
    ->group(function () {
        Route::get('dashboard', DashboardController::class)->name('dashboard');
    });

Route::middleware(['auth'])->group(function () {
    Route::get('/dashboard', DashboardController::class)->name('dashboard.personal');
    Route::post('invitations/{invitation}/accept', [TeamInvitationController::class, 'accept'])->name('invitations.accept');
    Route::delete('invitations/{invitation}', [TeamInvitationController::class, 'decline'])->name('invitations.decline');

    Route::get('/teachers', [TeacherController::class, 'index'])->middleware('tenant.permission:teachers.view')->name('teachers.index');
    Route::get('/teachers/{id}', [TeacherController::class, 'show'])->middleware('tenant.permission:teachers.view')->name('teachers.show');
    Route::get('/teachers/{id}/edit', [TeacherController::class, 'edit'])->middleware('tenant.permission:teachers.update')->name('teachers.edit');
    Route::post('/teachers', [TeacherController::class, 'store'])->middleware('tenant.permission:teachers.create')->name('teachers.store');
    Route::put('/teachers/{id}', [TeacherController::class, 'update'])->middleware('tenant.permission:teachers.update')->name('teachers.update');
    Route::delete('/teachers/{id}', [TeacherController::class, 'destroy'])->middleware('tenant.permission:teachers.delete')->name('teachers.destroy');

    Route::get('/students', [StudentController::class, 'index'])->middleware('tenant.permission:students.view')->name('students.index');
    Route::get('/students/{id}', [StudentController::class, 'show'])->middleware('tenant.permission:students.view')->name('students.show');
    // Staff (teachers/admins) may inspect a student's academic details.
    // Financial data is intentionally never loaded by these controllers.
    Route::get('/students/{studentId}/progress', [StudentProgressController::class, 'index'])
        ->middleware('tenant.permission:students.view,grades.view')
        ->whereNumber('studentId')
        ->name('students.progress');
    Route::get('/students/{studentId}/coursework', [StudentCourseworkController::class, 'index'])
        ->middleware('tenant.permission:students.view,assignments.view')
        ->whereNumber('studentId')
        ->name('students.coursework');
    Route::get('/students/{studentId}/services', [StudentServicesStaffController::class, 'show'])
        ->middleware('tenant.permission:students.view')
        ->whereNumber('studentId')
        ->name('students.services');
    Route::post('/students/{studentId}/holds', [StudentServicesStaffController::class, 'storeHold'])
        ->middleware('tenant.permission:students.view,holds.manage')
        ->whereNumber('studentId')
        ->name('students.holds.store');
    Route::patch('/students/{studentId}/holds/{holdId}/resolve', [StudentServicesStaffController::class, 'resolveHold'])
        ->middleware('tenant.permission:students.view,holds.manage')
        ->whereNumber(['studentId', 'holdId'])
        ->name('students.holds.resolve');
    Route::patch('/students/{studentId}/documents/{documentId}', [StudentServicesStaffController::class, 'updateDocumentRequest'])
        ->middleware('tenant.permission:students.view,documents.manage')
        ->whereNumber(['studentId', 'documentId'])
        ->name('students.documents.update');
    Route::post('/students/{studentId}/attendance', [StudentServicesStaffController::class, 'storeAttendance'])
        ->middleware('tenant.permission:students.view,attendance.manage')
        ->whereNumber('studentId')
        ->name('students.attendance.store');
    Route::patch('/students/{studentId}/advising/{requestId}', [StudentServicesStaffController::class, 'scheduleAdvising'])
        ->middleware('tenant.permission:students.view,advising.manage')
        ->whereNumber(['studentId', 'requestId'])
        ->name('students.advising.update');
    Route::patch('/students/{studentId}/support/{requestId}', [StudentServicesStaffController::class, 'respondSupport'])
        ->middleware('tenant.permission:students.view,support.manage')
        ->whereNumber(['studentId', 'requestId'])
        ->name('students.support.update');
    Route::post('/students/{studentId}/awards', [StudentServicesStaffController::class, 'storeAward'])
        ->middleware('tenant.permission:students.view,financial-aid.manage')
        ->whereNumber('studentId')
        ->name('students.awards.store');
    Route::post('/students/{studentId}/payment-plans', [StudentServicesStaffController::class, 'storePaymentPlan'])
        ->middleware('tenant.permission:students.view,payment-plans.manage')
        ->whereNumber('studentId')
        ->name('students.payment-plans.store');
    Route::post('/students', [StudentController::class, 'store'])->middleware('tenant.permission:students.create')->name('students.store');
    Route::put('/students/{id}', [StudentController::class, 'update'])->middleware('tenant.permission:students.update')->name('students.update');
    Route::delete('/students/{id}', [StudentController::class, 'destroy'])->middleware('tenant.permission:students.delete')->name('students.destroy');

    Route::get('/courses', [CourseController::class, 'index'])->middleware('tenant.permission:courses.view')->name('courses.index');
    Route::get('/courses/{id}', [CourseController::class, 'show'])->middleware('tenant.permission:courses.view')->name('courses.show');
    Route::post('/courses', [CourseController::class, 'store'])->middleware('tenant.permission:courses.create')->name('courses.store');
    Route::put('/courses/{id}', [CourseController::class, 'update'])->middleware('tenant.permission:courses.update')->name('courses.update');
    Route::delete('/courses/{id}', [CourseController::class, 'destroy'])->middleware('tenant.permission:courses.delete')->name('courses.destroy');

    Route::get('/courses/{courseId}/modules', [CourseModuleController::class, 'index'])
        ->middleware('tenant.permission:course-content.manage')
        ->name('courses.modules.index');
    Route::post('/courses/{courseId}/modules', [CourseModuleController::class, 'storeModule'])
        ->middleware('tenant.permission:course-content.manage')
        ->name('courses.modules.store');
    Route::put('/course-modules/{moduleId}', [CourseModuleController::class, 'updateModule'])
        ->middleware('tenant.permission:course-content.manage')
        ->name('course-modules.update');
    Route::delete('/course-modules/{moduleId}', [CourseModuleController::class, 'destroyModule'])
        ->middleware('tenant.permission:course-content.manage')
        ->name('course-modules.destroy');
    Route::post('/course-modules/{moduleId}/lessons', [CourseModuleController::class, 'storeLesson'])
        ->middleware('tenant.permission:course-content.manage')
        ->name('course-modules.lessons.store');
    Route::put('/lessons/{lessonId}', [CourseModuleController::class, 'updateLesson'])
        ->middleware('tenant.permission:course-content.manage')
        ->name('lessons.update');
    Route::delete('/lessons/{lessonId}', [CourseModuleController::class, 'destroyLesson'])
        ->middleware('tenant.permission:course-content.manage')
        ->name('lessons.destroy');

    Route::get('/academic-sections', [AcademicSetupController::class, 'index'])
        ->middleware('tenant.permission:sections.manage,terms.manage')
        ->name('academic-sections.index');
    Route::post('/academic-terms', [AcademicSetupController::class, 'storeTerm'])
        ->middleware('tenant.permission:terms.manage')
        ->name('academic-terms.store');
    Route::put('/academic-terms/{termId}', [AcademicSetupController::class, 'updateTerm'])
        ->middleware('tenant.permission:terms.manage')
        ->name('academic-terms.update');
    Route::delete('/academic-terms/{termId}', [AcademicSetupController::class, 'destroyTerm'])
        ->middleware('tenant.permission:terms.manage')
        ->name('academic-terms.destroy');
    Route::post('/course-sections', [AcademicSetupController::class, 'storeSection'])
        ->middleware('tenant.permission:sections.manage')
        ->name('course-sections.store');
    Route::put('/course-sections/{sectionId}', [AcademicSetupController::class, 'updateSection'])
        ->middleware('tenant.permission:sections.manage')
        ->name('course-sections.update');
    Route::delete('/course-sections/{sectionId}', [AcademicSetupController::class, 'destroySection'])
        ->middleware('tenant.permission:sections.manage')
        ->name('course-sections.destroy');

    // Enrollment administration is staff-only. Students enroll and drop through
    // the self-service catalog/classes routes, which remain scoped to their own
    // student profile.
    Route::get('/enrollments', [EnrollmentController::class, 'index'])->middleware('tenant.permission:students.view,enrollments.view')->name('enrollments.index');
    Route::get('/enrollments/create', [EnrollmentController::class, 'create'])->middleware('tenant.permission:students.view,enrollments.create')->name('enrollments.create');
    Route::get('/enrollments/{id}/edit', [EnrollmentController::class, 'edit'])->whereNumber('id')->middleware('tenant.permission:students.view,enrollments.update')->name('enrollments.edit');
    Route::get('/enrollments/{id}', [EnrollmentController::class, 'show'])->whereNumber('id')->middleware('tenant.permission:students.view,enrollments.view')->name('enrollments.show');
    Route::post('/enrollments', [EnrollmentController::class, 'store'])->middleware('tenant.permission:students.view,enrollments.create')->name('enrollments.store');
    Route::put('/enrollments/{id}', [EnrollmentController::class, 'update'])->whereNumber('id')->middleware('tenant.permission:students.view,enrollments.update')->name('enrollments.update');
    Route::delete('/enrollments/{id}', [EnrollmentController::class, 'destroy'])->whereNumber('id')->middleware('tenant.permission:students.view,enrollments.delete')->name('enrollments.destroy');

    Route::get('/catalog', [StudentPortalController::class, 'catalog'])
        ->middleware('tenant.permission:catalog.view')
        ->name('catalog.index');
    Route::post('/catalog/sections/{sectionId}/enroll', [StudentPortalController::class, 'enroll'])
        ->middleware('tenant.permission:enrollments.create')
        ->name('catalog.enroll');
    Route::get('/my-classes', [StudentPortalController::class, 'myClasses'])
        ->middleware('tenant.permission:enrollments.view')
        ->name('my-classes.index');
    Route::get('/student-center', [StudentExperienceController::class, 'index'])
        ->middleware('tenant.permission:assignments.view')
        ->name('student-center.index');
    Route::get('/transcript', [StudentExperienceController::class, 'transcript'])
        ->middleware('tenant.permission:grades.view')
        ->name('student.transcript');
    Route::get('/my-progress', [StudentProgressController::class, 'index'])
        ->middleware('tenant.permission:grades.view')
        ->name('student.progress');
    Route::get('/my-schedule', [StudentScheduleController::class, 'index'])
        ->middleware('tenant.permission:schedule.view')
        ->name('student.schedule');
    Route::get('/my-coursework', [StudentCourseworkController::class, 'index'])
        ->middleware('tenant.permission:assignments.view')
        ->name('student.coursework');
    Route::get('/my-records', [StudentRecordsController::class, 'index'])
        ->middleware('tenant.permission:student-profile.view')
        ->name('student.records');
    Route::patch('/my-records', [StudentRecordsController::class, 'updateProfile'])
        ->middleware('tenant.permission:student-profile.update')
        ->name('student.records.update');
    Route::post('/my-records/documents', [StudentRecordsController::class, 'requestDocument'])
        ->middleware('tenant.permission:documents.request')
        ->name('student.records.documents.store');
    Route::get('/my-support', [StudentSupportController::class, 'index'])
        ->middleware('tenant.permission:support.view')
        ->name('student.support');
    Route::post('/my-support', [StudentSupportController::class, 'storeSupportRequest'])
        ->middleware('tenant.permission:support.request')
        ->name('student.support.store');
    Route::post('/my-support/advising', [StudentSupportController::class, 'storeAdvisingRequest'])
        ->middleware('tenant.permission:advising.request')
        ->name('student.support.advising.store');
    Route::get('/my-messages', [StudentMessageController::class, 'index'])
        ->middleware('tenant.permission:messages.view')
        ->name('student.messages');
    Route::patch('/my-messages/{messageId}/read', [StudentMessageController::class, 'markRead'])
        ->middleware('tenant.permission:messages.view')
        ->whereNumber('messageId')
        ->name('student.messages.read');
    Route::post('/messages', [StudentMessageController::class, 'store'])
        ->middleware('tenant.permission:messages.manage')
        ->name('messages.store');
    Route::get('/my-tuition', [StudentTuitionController::class, 'index'])
        ->middleware('tenant.permission:tuition.view')
        ->name('student.tuition');
    Route::post('/my-tuition/invoices/{invoiceId}/payments', [StudentTuitionController::class, 'pay'])
        ->middleware('tenant.permission:tuition.pay')
        ->whereNumber('invoiceId')
        ->name('student.tuition.payments.store');
    Route::post('/assignments/{assignmentId}/submissions', [StudentExperienceController::class, 'submit'])
        ->middleware('tenant.permission:assignments.submit')
        ->whereNumber('assignmentId')
        ->name('assignments.submit');
    Route::get('/course-resources/{resourceId}/download', [StudentExperienceController::class, 'downloadResource'])
        ->middleware('tenant.permission:resources.view')
        ->whereNumber('resourceId')
        ->name('course-resources.download');
    Route::get('/gradebook', [AcademicStaffController::class, 'gradebook'])
        ->middleware('tenant.permission:assignments.manage,grades.manage')
        ->name('gradebook.index');
    Route::post('/course-sections/{sectionId}/assignments', [AcademicStaffController::class, 'storeAssignment'])
        ->middleware('tenant.permission:assignments.manage')
        ->whereNumber('sectionId')
        ->name('assignments.store');
    Route::post('/course-sections/{sectionId}/resources', [AcademicStaffController::class, 'storeResource'])
        ->middleware('tenant.permission:resources.manage')
        ->whereNumber('sectionId')
        ->name('course-resources.store');
    Route::post('/gradebook/comments', [AcademicStaffController::class, 'storeComment'])
        ->middleware('tenant.permission:grades.manage')
        ->name('gradebook.comments.store');
    Route::patch('/gradebook/submissions/{submissionId}', [AcademicStaffController::class, 'gradeSubmission'])
        ->middleware('tenant.permission:grades.manage')
        ->whereNumber('submissionId')
        ->name('gradebook.submissions.update');
    Route::get('/submissions/{submissionId}/download', [AcademicStaffController::class, 'downloadSubmission'])
        ->middleware('tenant.permission:assignments.view')
        ->whereNumber('submissionId')
        ->name('submissions.download');
    Route::get('/finance', [FinanceController::class, 'index'])
        ->middleware('tenant.permission:finance.view')
        ->name('finance.index');
    Route::post('/finance/invoices', [FinanceController::class, 'storeInvoice'])
        ->middleware('tenant.permission:finance.manage')
        ->name('finance.invoices.store');
    Route::post('/finance/invoices/{invoiceId}/payments', [FinanceController::class, 'storePayment'])
        ->middleware('tenant.permission:finance.manage')
        ->whereNumber('invoiceId')
        ->name('finance.payments.store');
    Route::get('/campus', [CampusController::class, 'index'])
        ->middleware('tenant.permission:communications.view')
        ->name('campus.index');
    Route::post('/campus', [CampusController::class, 'store'])
        ->middleware('tenant.permission:communications.manage')
        ->name('campus.store');
    Route::delete('/campus/{postId}', [CampusController::class, 'destroy'])
        ->middleware('tenant.permission:communications.manage')
        ->whereNumber('postId')
        ->name('campus.destroy');
    Route::get('/grading-scale', [GradingScaleController::class, 'edit'])
        ->middleware('tenant.permission:users.manage')
        ->name('grading-scale.edit');
    Route::put('/grading-scale', [GradingScaleController::class, 'update'])
        ->middleware('tenant.permission:users.manage')
        ->name('grading-scale.update');
    Route::delete('/my-classes/{enrollmentId}', [StudentPortalController::class, 'drop'])
        ->middleware('tenant.permission:enrollments.delete')
        ->name('my-classes.drop');
    Route::get('/my-classes/{sectionId}/learn/{lessonId?}', [CourseModuleController::class, 'learn'])
        ->middleware('tenant.permission:enrollments.view')
        ->name('my-classes.learn');
    Route::patch('/my-classes/{sectionId}/lessons/{lessonId}/progress', [CourseModuleController::class, 'updateProgress'])
        ->middleware('tenant.permission:lesson-progress.update')
        ->name('my-classes.lessons.progress');

    Route::get('/reports', [ReportController::class, 'index'])
        ->middleware('tenant.permission:reports.view')
        ->name('reports.index');
    Route::get('/reports/export', [ReportController::class, 'export'])
        ->middleware('tenant.permission:reports.view')
        ->name('reports.export');

    Route::get('/users', [UserController::class, 'index'])
        ->middleware('tenant.permission:users.manage,roles.manage')
        ->name('users.index');
    Route::post('/users', [UserController::class, 'store'])
        ->middleware('tenant.permission:users.manage')
        ->name('users.store');
    Route::patch('/users/{userId}/role', [UserController::class, 'assignRole'])
        ->middleware('tenant.permission:users.manage')
        ->name('users.role.update');
    Route::patch('/users/{userId}/active', [UserController::class, 'toggleActive'])
        ->middleware('tenant.permission:users.manage')
        ->name('users.active.update');
    Route::post('/users/roles', [UserController::class, 'storeRole'])
        ->middleware('tenant.permission:roles.manage')
        ->name('users.roles.store');
    Route::put('/users/roles/{roleId}', [UserController::class, 'updateRole'])
        ->middleware('tenant.permission:roles.manage')
        ->name('users.roles.update');
    Route::delete('/users/roles/{roleId}', [UserController::class, 'destroyRole'])
        ->middleware('tenant.permission:roles.manage')
        ->name('users.roles.destroy');

    Route::get('tenant', [TenantController::class, 'edit'])
        ->middleware('tenant.permission:users.manage')
        ->name('tenant.edit');
    Route::put('tenant', [TenantController::class, 'update'])
        ->middleware('tenant.permission:users.manage')
        ->name('tenant.update');
});

require __DIR__.'/settings.php';
