<?php

namespace App\Enums;

enum TenantPermission: string
{
    case ViewStudents = 'students.view';
    case CreateStudents = 'students.create';
    case UpdateStudents = 'students.update';
    case DeleteStudents = 'students.delete';
    case ViewTeachers = 'teachers.view';
    case CreateTeachers = 'teachers.create';
    case UpdateTeachers = 'teachers.update';
    case DeleteTeachers = 'teachers.delete';
    case ViewCourses = 'courses.view';
    case CreateCourses = 'courses.create';
    case UpdateCourses = 'courses.update';
    case DeleteCourses = 'courses.delete';
    case ViewEnrollments = 'enrollments.view';
    case CreateEnrollments = 'enrollments.create';
    case UpdateEnrollments = 'enrollments.update';
    case DeleteEnrollments = 'enrollments.delete';
    case ViewReports = 'reports.view';
    case CreateReports = 'reports.create';
    case ViewCatalog = 'catalog.view';
    case ManageCourseContent = 'course-content.manage';
    case ManageSections = 'sections.manage';
    case ManageTerms = 'terms.manage';
    case ManageUsers = 'users.manage';
    case ManageRoles = 'roles.manage';
    case ViewAssignments = 'assignments.view';
    case SubmitAssignments = 'assignments.submit';
    case ManageAssignments = 'assignments.manage';
    case ViewGrades = 'grades.view';
    case ManageGrades = 'grades.manage';
    case ViewSchedule = 'schedule.view';
    case ViewResources = 'resources.view';
    case ManageResources = 'resources.manage';
    case ViewCommunications = 'communications.view';
    case ManageCommunications = 'communications.manage';
    case ViewFinance = 'finance.view';
    case ManageFinance = 'finance.manage';
    case ViewTuition = 'tuition.view';
    case PayTuition = 'tuition.pay';
    case UpdateLessonProgress = 'lesson-progress.update';
    case ViewStudentProfile = 'student-profile.view';
    case UpdateStudentProfile = 'student-profile.update';
    case ViewHolds = 'holds.view';
    case ManageHolds = 'holds.manage';
    case ViewDocuments = 'documents.view';
    case RequestDocuments = 'documents.request';
    case ManageDocuments = 'documents.manage';
    case ViewAdvising = 'advising.view';
    case RequestAdvising = 'advising.request';
    case ManageAdvising = 'advising.manage';
    case ViewSupport = 'support.view';
    case RequestSupport = 'support.request';
    case ManageSupport = 'support.manage';
    case ViewFinancialAid = 'financial-aid.view';
    case ManageFinancialAid = 'financial-aid.manage';
    case ViewPaymentPlans = 'payment-plans.view';
    case ManagePaymentPlans = 'payment-plans.manage';
    case ViewAttendance = 'attendance.view';
    case ManageAttendance = 'attendance.manage';
    case ViewMessages = 'messages.view';
    case ManageMessages = 'messages.manage';

    public function label(): string
    {
        [$area, $action] = explode('.', $this->value);

        return ucfirst($action).' '.ucwords(str_replace('-', ' ', $area));
    }

    public function group(): string
    {
        return ucwords(str_replace('-', ' ', explode('.', $this->value)[0]));
    }

    /**
     * @return array<array{value: string, label: string, group: string}>
     */
    public static function options(): array
    {
        return array_map(
            fn (self $permission) => [
                'value' => $permission->value,
                'label' => $permission->label(),
                'group' => $permission->group(),
            ],
            self::cases(),
        );
    }
}
