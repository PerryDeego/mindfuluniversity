import { Link, usePage } from '@inertiajs/react';
import {
    AlertCircle,
    BookOpen,
    BarChart3,
    Building2,
    CalendarDays,
    ClipboardCheck,
    ClipboardList,
    FileText,
    GraduationCap,
    LayoutGrid,
    Library,
    LifeBuoy,
    Megaphone,
    MessageSquare,
    Settings,
    UserCheck,
    UserCircle,
    Users,
    Wallet,
    type LucideIcon,
} from 'lucide-react';
import AppLogo from '@/components/app-logo';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import { TeamSwitcher } from '@/components/team-switcher';
import { index as coursesIndex } from '@/routes/courses';
import { index as studentsIndex } from '@/routes/students';
import { index as teachersIndex } from '@/routes/teachers';
import { index as usersIndex } from '@/routes/users';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { dashboard } from '@/routes';
import type { NavItem } from '@/types';

export function AppSidebar() {
    const page = usePage();
    const auth = page.props.auth;
    const teamSlug = page.props.currentTeam?.slug;
    const dashboardUrl = teamSlug ? dashboard(teamSlug) : '/dashboard';
    const permissions = auth.permissions ?? [];
    const has = (permission: string): boolean => permissions.includes(permission);
    const roleName = (auth.role_name ?? '').toLowerCase();
    const isStudent = auth.is_student === true;
    const isTeacher = auth.is_teacher === true;
    const canViewUsers = has('users.manage') && has('roles.manage');
    const canManageUsers = has('users.manage');
    const canManageAcademicSections = has('sections.manage') && has('terms.manage');
    const isAdministrator =
        canViewUsers ||
        roleName.includes('administrator') ||
        roleName.includes('registrar');
    const isNamedAdvisor = roleName.includes('advisor');
    const isNamedFaculty = isTeacher || roleName.includes('faculty') || roleName.includes('teacher');
    const isAdvisor =
        !isStudent &&
        !isAdministrator &&
        (isNamedAdvisor ||
            (!isNamedFaculty && has('advising.manage') && has('students.view')));
    const isFaculty =
        !isStudent &&
        !isAdministrator &&
        !isAdvisor &&
        (isNamedFaculty || has('course-content.manage'));
    const actionCounts = auth.student_action_items ?? {
        holds: 0,
        bills: 0,
        documents: 0,
        messages: 0,
        total: 0,
    };

    const item = (
        title: string,
        href: NavItem['href'],
        icon: LucideIcon,
        section: string,
        badge?: number,
    ): NavItem => ({
        title,
        href,
        icon,
        section,
        ...(badge !== undefined && badge > 0 ? { badge } : {}),
    });

    const accountItems: NavItem[] = [
        item('Settings', '/settings', Settings, 'Account'),
        item('Profile', '/settings/profile', UserCircle, 'Account'),
    ];

    const studentItems: NavItem[] = [
        item('Dashboard', dashboardUrl, LayoutGrid, 'Today'),
        ...(has('holds.view') && has('student-profile.view')
            ? [item('Holds & alerts', '/my-records', AlertCircle, 'Action items', actionCounts.holds)]
            : []),
        ...(has('tuition.view')
            ? [item('Upcoming bills', '/my-tuition', Wallet, 'Action items', actionCounts.bills)]
            : []),
        ...(has('documents.request') && has('student-profile.view')
            ? [item('Request transcript', '/my-records', FileText, 'Action items', actionCounts.documents)]
            : []),
        ...(has('messages.view')
            ? [item('Unread messages', '/my-messages', MessageSquare, 'Action items', actionCounts.messages)]
            : []),
        ...(has('schedule.view')
            ? [item("Today's classes", '/my-schedule', CalendarDays, 'Today')]
            : []),
        ...(has('assignments.view')
            ? [item('Coursework due', '/my-coursework', ClipboardList, 'Today')]
            : []),
        ...(has('attendance.view') && has('schedule.view')
            ? [item('Attendance', '/my-schedule', ClipboardCheck, 'Today')]
            : []),
        ...(has('catalog.view')
            ? [item('Register / drop courses', '/catalog', BookOpen, 'Quick links')]
            : []),
        ...(has('enrollments.view')
            ? [item('My classes', '/my-classes', CalendarDays, 'Quick links')]
            : []),
        // Retained from the original sidebar: the all-in-one student hub.
        ...(has('assignments.view') && has('enrollments.view')
            ? [item('Student center', '/student-center', ClipboardList, 'Quick links')]
            : []),
        ...(has('tuition.pay') && has('tuition.view')
            ? [item('Make a payment', '/my-tuition', Wallet, 'Quick links')]
            : []),
        ...(has('student-profile.update') && has('student-profile.view')
            ? [item('Update personal info', '/my-records', UserCircle, 'Quick links')]
            : []),
        ...(has('grades.view')
            ? [item('Academic progress', '/my-progress', GraduationCap, 'Quick links')]
            : []),
        ...(has('grades.view')
            ? [item('Transcript', '/transcript', FileText, 'Quick links')]
            : []),
        ...(has('support.view')
            ? [item('Advising & support', '/my-support', LifeBuoy, 'Quick links')]
            : []),
        ...(has('communications.view')
            ? [item('Campus life', '/campus', Megaphone, 'Quick links')]
            : []),
    ];

    const advisorItems: NavItem[] = [
        item('Dashboard', dashboardUrl, LayoutGrid, 'Overview'),
        ...(has('students.view')
            ? [item('Assigned advisees', studentsIndex.url(), Users, 'Advising')]
            : []),
        ...(has('advising.manage')
            ? [item('Advising queue', studentsIndex.url(), ClipboardList, 'Advising')]
            : []),
        ...(has('enrollments.view') && has('students.view')
            ? [item('Academic alerts', '/enrollments', AlertCircle, 'Advising')]
            : []),
        ...(has('grades.view')
            ? [
                item(
                    'Degree progress',
                    has('assignments.manage') && has('grades.manage') ? '/gradebook' : studentsIndex.url(),
                    GraduationCap,
                    'Advising',
                ),
            ]
            : []),
        ...(has('holds.manage')
            ? [item('Approve / lift holds', studentsIndex.url(), ClipboardCheck, 'Advising')]
            : []),
        ...(has('documents.manage')
            ? [item('Transcript requests', studentsIndex.url(), FileText, 'Advising')]
            : []),
        ...(has('support.manage')
            ? [item('Support cases', studentsIndex.url(), LifeBuoy, 'Services')]
            : []),
    ];

    const facultyItems: NavItem[] = [
        item('Dashboard', dashboardUrl, LayoutGrid, 'Overview'),
        ...(has('courses.view')
            ? [item('My courses', coursesIndex.url(), BookOpen, 'Teaching')]
            : []),
        ...(has('students.view')
            ? [item('Class rosters', studentsIndex.url(), Users, 'Teaching')]
            : []),
        ...(has('assignments.manage') && has('grades.manage')
            ? [item('Gradebook', '/gradebook', ClipboardCheck, 'Teaching')]
            : []),
        ...(has('attendance.manage')
            ? [item('Attendance', studentsIndex.url(), CalendarDays, 'Teaching')]
            : []),
        ...(has('course-content.manage')
            ? [item('Course content', coursesIndex.url(), Library, 'Coursework')]
            : []),
        ...(has('messages.manage') || has('communications.manage')
            ? [item('Student messages', '/campus', MessageSquare, 'Communication')]
            : []),
    ];

    const registrarItems: NavItem[] = [
        item('Dashboard', dashboardUrl, LayoutGrid, 'Overview'),
        ...(has('reports.view')
            ? [item('System health', '/reports', BarChart3, 'Operations')]
            : []),
        ...(has('enrollments.view') && has('students.view')
            ? [item('Enrollment metrics', '/enrollments', ClipboardCheck, 'Operations')]
            : []),
        ...(has('students.view')
            ? [item('Unresolved holds', studentsIndex.url(), AlertCircle, 'Operations')]
            : []),
        ...(canManageAcademicSections
            ? [item('Academic calendars', '/academic-sections', CalendarDays, 'Operations')]
            : []),
        ...(has('documents.manage')
            ? [item('Transcript requests', studentsIndex.url(), FileText, 'Operations')]
            : []),
        ...(has('finance.view') ? [item('Finance', '/finance', Wallet, 'Operations')] : []),
        ...(has('reports.view')
            ? [item('Reports & Analytics', '/reports', BarChart3, 'Operations')]
            : []),
        ...(has('teachers.view')
            ? [item('Teachers', teachersIndex.url(), UserCheck, 'People & access')]
            : []),
        ...(canViewUsers
            ? [item('Users & Roles', usersIndex.url(), Users, 'People & access')]
            : []),
        ...(canManageUsers
            ? [item('School Profile', '/tenant', Building2, 'People & access')]
            : []),
        ...(has('users.manage')
            ? [item('Grading scale', '/grading-scale', GraduationCap, 'People & access')]
            : []),
    ];

    const platformItems: NavItem[] = [
        item('Dashboard', dashboardUrl, LayoutGrid, 'Platform'),
        ...(has('courses.view') ? [item('Courses', coursesIndex.url(), BookOpen, 'Platform')] : []),
        ...(has('catalog.view') ? [item('Course catalog', '/catalog', Library, 'Platform')] : []),
        ...(has('students.view')
            ? [item('Students', studentsIndex.url(), GraduationCap, 'Platform')]
            : []),
        ...(has('teachers.view') ? [item('Teachers', teachersIndex.url(), UserCheck, 'Platform')] : []),
        ...(has('enrollments.view') ? [item('My classes', '/my-classes', CalendarDays, 'Platform')] : []),
        ...(isStudent && has('assignments.view') && has('enrollments.view')
            ? [item('Student center', '/student-center', ClipboardList, 'Platform')]
            : []),
        ...(has('assignments.manage') && has('grades.manage')
            ? [item('Gradebook', '/gradebook', ClipboardCheck, 'Platform')]
            : []),
        ...(has('finance.view') ? [item('Finance', '/finance', Wallet, 'Platform')] : []),
        ...(has('communications.view') ? [item('Campus life', '/campus', Megaphone, 'Platform')] : []),
        ...(has('enrollments.view') && has('students.view')
            ? [item('Enrollment management', '/enrollments', ClipboardCheck, 'Platform')]
            : []),
        ...(has('reports.view') ? [item('Reports & Analytics', '/reports', BarChart3, 'Platform')] : []),
        ...(canManageAcademicSections
            ? [item('Academic Terms', '/academic-sections', CalendarDays, 'Platform')]
            : []),
        ...(canViewUsers ? [item('Users & Roles', usersIndex.url(), Users, 'Platform')] : []),
        ...(canManageUsers ? [item('School Profile', '/tenant', Building2, 'Platform')] : []),
        ...(has('users.manage')
            ? [item('Grading scale', '/grading-scale', GraduationCap, 'Platform')]
            : []),
    ];

    let roleItems: NavItem[];
    if (isStudent) {
        roleItems = studentItems;
    } else if (isAdministrator) {
        roleItems = registrarItems;
    } else if (isAdvisor) {
        roleItems = advisorItems;
    } else if (isFaculty) {
        roleItems = facultyItems;
    } else {
        roleItems = platformItems;
    }

    const mainNavItems = [...roleItems, ...accountItems];

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href={dashboardUrl} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <TeamSwitcher />
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={mainNavItems} />
            </SidebarContent>

            <SidebarFooter>
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
