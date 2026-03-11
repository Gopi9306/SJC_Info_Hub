import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { 
  LayoutDashboard, Users, Layers, BookOpen, Bell, Calendar, 
  Download, FileText, Settings, Briefcase, GraduationCap 
} from 'lucide-react';

const Sidebar = () => {
  const { user } = useAuth();
  const role = user?.role;

  const getNavItems = () => {
    switch(role) {
      case 'Admin':
        return [
          { name: 'Dashboard', path: '/dashboard', icon: <LayoutDashboard size={20} /> },
          { name: 'Users Management', path: '/admin/users', icon: <Users size={20} /> },
          { name: 'Sections', path: '/admin/sections', icon: <Layers size={20} /> },
        ];
      case 'COIM':
        return [
          { name: 'Dashboard', path: '/dashboard', icon: <LayoutDashboard size={20} /> },
          { name: 'Common Categories', path: '/common/categories', icon: <Layers size={20} /> },
          { name: 'My Posts', path: '/common/posts', icon: <FileText size={20} /> },
          { name: 'Reports', path: '/reports', icon: <BookOpen size={20} /> },
        ];
      case 'DIM':
        return [
          { name: 'Dashboard', path: '/dashboard', icon: <LayoutDashboard size={20} /> },
          { name: 'Dept Categories', path: '/department/categories', icon: <Briefcase size={20} /> },
          { name: 'My Posts', path: '/department/posts', icon: <FileText size={20} /> },
          { name: 'Reports', path: '/reports', icon: <BookOpen size={20} /> },
        ];
      case 'CLIM':
        return [
          { name: 'Dashboard', path: '/dashboard', icon: <LayoutDashboard size={20} /> },
          { name: 'Class Categories', path: '/classroom/categories', icon: <GraduationCap size={20} /> },
          { name: 'My Posts', path: '/classroom/posts', icon: <FileText size={20} /> },
          { name: 'Reports', path: '/reports', icon: <BookOpen size={20} /> },
        ];
      case 'Student':
        return [
          { name: 'Dashboard', path: '/dashboard', icon: <LayoutDashboard size={20} /> },
          { name: 'Common Info', path: '/common/categories', icon: <Layers size={20} /> },
          { name: 'Department Info', path: '/department/categories', icon: <Briefcase size={20} /> },
          { name: 'Classroom Info', path: '/classroom/categories', icon: <GraduationCap size={20} /> },
          { name: 'Notifications', path: '/student/notifications', icon: <Bell size={20} /> },
          { name: 'Calendar', path: '/student/calendar', icon: <Calendar size={20} /> },
          { name: 'Downloads', path: '/student/downloads', icon: <Download size={20} /> },
        ];
      default:
        return [];
    }
  };

  const navItems = getNavItems();

  return (
    <aside className="w-64 bg-slate-900 border-r border-slate-800 text-slate-300 flex flex-col hidden md:flex min-h-screen fixed h-full left-0 top-0">
      <div className="h-16 flex items-center px-6 border-b border-slate-800 bg-slate-950">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-primary-600 flex items-center justify-center text-white font-bold text-lg">
            C
          </div>
          <span className="text-lg font-bold text-white tracking-tight">Info Hub</span>
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto py-6 px-4">
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4 px-2">
          Navigation
        </p>
        <nav className="space-y-1">
          {navItems.map((item, index) => (
            <NavLink
              key={index}
              to={item.path}
              className={({ isActive }) => 
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-300 group ${
                  isActive 
                    ? 'bg-primary-600/10 text-primary-400' 
                    : 'text-slate-400 hover:text-white hover:bg-slate-800 hover:translate-x-1'
                }`
              }
            >
              {item.icon}
              {item.name}
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="p-4 border-t border-slate-800">
        <div className="bg-slate-800/50 rounded-xl p-4">
          <p className="text-xs text-slate-400 mb-2">Logged in as</p>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-white text-sm font-medium">
               {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">{user?.name}</p>
              <p className="text-xs text-primary-400 truncate">{user?.role}</p>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
