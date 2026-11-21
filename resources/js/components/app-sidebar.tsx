import { Link, usePage } from '@inertiajs/react';
import {
    BookOpen,
    BarChart3,
    Building2,
    CalendarDays,
    ClipboardCheck,
    ClipboardList,
    GraduationCap,
    LayoutGrid,
    Library,
    Megaphone,
    Settings,
    UserCheck,
    UserCircle,
    Users,
    Wallet,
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
    const teamSlug = page.props.currentTeam?.slug;
    const dashboardUrl = teamSlug ? dashboard(teamSlug) : '/dashboard';
    const permissions = page.props.auth.permissions ?? [];
    const canManageUsers =
        permissions.includes('users.manage') || permissions.includes('roles.manage');
    const canManageAcademicSections =
        permissions.includes('sections.manage') || permissions.includes('terms.manage');

    const mainNavItems: NavItem[] = [
        {
            title: 'Dashboard',
            href: dashboardUrl,
            icon: LayoutGrid,
        },
        ...(permissions.includes('courses.view') ? [{
            title: 'Courses',
            href: coursesIndex.url(),
            icon: BookOpen,
        }] : []),
        ...(permissions.includes('catalog.view') ? [{
            title: 'Course catalog',
            href: '/catalog',
            icon: Library,
        }] : []),
        ...(permissions.includes('students.view') ? [{
            title: 'Students',
            href: studentsIndex.url(),
            icon: GraduationCap,
        }] : []),
        ...(permissions.includes('teachers.view') ? [{
            title: 'Teachers',
            href: teachersIndex.url(),
            icon: UserCheck,
        }] : []),
        ...(permissions.includes('enrollments.view') ? [{
            title: 'My classes',
            href: '/my-classes',
            icon: CalendarDays,
        }] : []),
        ...(permissions.includes('assignments.view') && permissions.includes('enrollments.view') ? [{
            title: 'Student center',
            href: '/student-center',
            icon: ClipboardList,
        }] : []),
        ...(permissions.includes('assignments.manage') || permissions.includes('grades.manage') ? [{
            title: 'Gradebook',
            href: '/gradebook',
            icon: ClipboardCheck,
        }] : []),
        ...(permissions.includes('finance.view') ? [{
            title: 'Finance',
            href: '/finance',
            icon: Wallet,
        }] : []),
        ...(permissions.includes('communications.manage') ? [{
            title: 'Campus life',
            href: '/campus',
            icon: Megaphone,
        }] : []),
        ...(permissions.includes('enrollments.view') && permissions.includes('students.view') ? [{
            title: 'Enrollment management',
            href: '/enrollments',
            icon: ClipboardCheck,
        }] : []),
        ...(permissions.includes('reports.view') ? [{
            title: 'Reports & Analytics',
            href: '/reports',
            icon: BarChart3,
        }] : []),
        ...(canManageAcademicSections ? [{
            title: 'Academic Terms',
            href: '/academic-sections',
            icon: CalendarDays,
        }] : []),
        ...(canManageUsers ? [{
            title: 'Users & Roles',
            href: usersIndex.url(),
            icon: Users,
        }] : []),
        ...(canManageUsers ? [{
            title: 'School Profile',
            href: '/tenant',
            icon: Building2,
        }] : []),
        ...(permissions.includes('users.manage') ? [{
            title: 'Grading scale',
            href: '/grading-scale',
            icon: GraduationCap,
        }] : []),
        {
            title: 'Settings',
            href: '/settings',
            icon: Settings,
        },
        {
            title: 'Profile',
            href: '/settings/profile',
            icon: UserCircle,
        },
    ];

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
