import {
  LayoutDashboard,
  Users,
  Layers,
  BookOpen,
  Bell,
  Calendar,
  Download,
  FileText,
  Briefcase,
  GraduationCap,
} from 'lucide-react';

export const getNavItemsByRole = (role) => {
  switch (role) {
    case 'Admin':
      return [
        { name: 'Dashboard', shortName: 'Home', path: '/dashboard', icon: LayoutDashboard },
        { name: 'Users Management', shortName: 'Users', path: '/admin/users', icon: Users },
        { name: 'Sections', shortName: 'Sections', path: '/admin/sections', icon: Layers },
      ];
    case 'COIM':
      return [
        { name: 'Dashboard', shortName: 'Home', path: '/dashboard', icon: LayoutDashboard },
        { name: 'Common Categories', shortName: 'Common', path: '/common/categories', icon: Layers },
        { name: 'My Posts', shortName: 'Posts', path: '/common/posts', icon: FileText },
        { name: 'Reports', shortName: 'Reports', path: '/reports', icon: BookOpen },
      ];
    case 'DIM':
      return [
        { name: 'Dashboard', shortName: 'Home', path: '/dashboard', icon: LayoutDashboard },
        { name: 'Dept Categories', shortName: 'Dept', path: '/department/categories', icon: Briefcase },
        { name: 'My Posts', shortName: 'Posts', path: '/department/posts', icon: FileText },
        { name: 'Reports', shortName: 'Reports', path: '/reports', icon: BookOpen },
      ];
    case 'CLIM':
      return [
        { name: 'Dashboard', shortName: 'Home', path: '/dashboard', icon: LayoutDashboard },
        { name: 'Class Categories', shortName: 'Class', path: '/classroom/categories', icon: GraduationCap },
        { name: 'My Posts', shortName: 'Posts', path: '/classroom/posts', icon: FileText },
        { name: 'Reports', shortName: 'Reports', path: '/reports', icon: BookOpen },
      ];
    case 'Student':
      return [
        { name: 'Dashboard', shortName: 'Home', path: '/dashboard', icon: LayoutDashboard },
        { name: 'Common Info', shortName: 'Common', path: '/common/categories', icon: Layers },
        { name: 'Department Info', shortName: 'Dept', path: '/department/categories', icon: Briefcase },
        { name: 'Classroom Info', shortName: 'Class', path: '/classroom/categories', icon: GraduationCap },
        { name: 'Notifications', shortName: 'Alerts', path: '/student/notifications', icon: Bell },
        { name: 'Calendar', shortName: 'Schedule', path: '/student/calendar', icon: Calendar },
        { name: 'Downloads', shortName: 'Files', path: '/student/downloads', icon: Download },
      ];
    default:
      return [];
  }
};

export const ROLE_META = {
  Admin: { label: 'Administrator', portalTitle: 'Admin Control Center', badge: 'bg-accent-500/20 text-accent-300 border-accent-500/35' },
  COIM: { label: 'Common Info Manager', portalTitle: 'Common Information Portal', badge: 'bg-primary-500/20 text-primary-300 border-primary-500/35' },
  DIM: { label: 'Department Manager', portalTitle: 'Department Information Portal', badge: 'bg-primary-500/20 text-primary-200 border-primary-400/35' },
  CLIM: { label: 'Classroom Manager', portalTitle: 'Classroom Information Portal', badge: 'bg-accent-500/20 text-accent-200 border-accent-400/35' },
  Student: { label: 'Student', portalTitle: 'Student Academic Hub', badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30' },
};
