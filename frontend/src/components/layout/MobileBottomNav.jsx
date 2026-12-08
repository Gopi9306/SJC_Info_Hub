import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getNavItemsByRole } from '../../config/navigation';

const MobileBottomNav = () => {
  const { user } = useAuth();
  const items = getNavItemsByRole(user?.role);

  // Pick up to 4-5 concise destinations for thumb-friendly bottom bar
  const barItems =
    user?.role === 'Student'
      ? items.filter((i) =>
          ['/dashboard', '/common/categories', '/department/categories', '/student/notifications', '/student/calendar'].includes(
            i.path
          )
        )
      : items.slice(0, 4);

  if (barItems.length === 0) return null;

  return (
    <nav
      aria-label="Mobile quick navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-slate-200/90 px-2 pt-1.5 pb-safe shadow-[0_-4px_20px_rgba(15,23,42,0.06)]"
    >
      <div className="flex items-center justify-around">
        {barItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center gap-1 py-1 px-2 rounded-xl min-w-[56px] transition-colors ${
                  isActive
                    ? 'text-primary-600'
                    : 'text-slate-400 hover:text-slate-700'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    className={`relative p-1.5 rounded-xl transition-colors ${
                      isActive ? 'bg-primary-50 text-primary-600' : ''
                    }`}
                  >
                    <Icon size={18} strokeWidth={isActive ? 2.4 : 2} />
                    {isActive && (
                      <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-accent-500" />
                    )}
                  </span>
                  <span className="text-[10px] font-semibold tracking-tight leading-none">
                    {item.shortName || item.name}
                  </span>
                </>
              )}
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
};

export default MobileBottomNav;
