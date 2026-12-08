import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { usePWA } from '../../context/PWAContext';
import { getNavItemsByRole, ROLE_META } from '../../config/navigation';
import { X, Download, CheckCircle2, Sparkles } from 'lucide-react';

const SidebarContent = ({ onNavigate }) => {
  const { user } = useAuth();
  const { canInstall, isInstalled, promptInstall } = usePWA();
  const navItems = getNavItemsByRole(user?.role);
  const roleMeta = ROLE_META[user?.role] || { label: user?.role, badge: 'bg-slate-800 text-slate-300 border-slate-700' };

  return (
    <div className="flex flex-col h-full bg-[#061529] text-slate-300">
      {/* Brand Header */}
      <div className="h-16 flex items-center justify-between px-5 border-b border-primary-900/50 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-white p-1 flex items-center justify-center shadow-sm ring-2 ring-accent-500/40">
            <img src="/sjc-logo.png" alt="SJC Logo" className="w-full h-full object-contain" />
          </div>
          <div>
            <span className="text-base font-bold text-white tracking-tight block leading-none">
              SJC <span className="text-accent-400">HUB</span>
            </span>
            <span className="text-[11px] font-medium text-primary-200/70 tracking-wide">
              Academic Portal
            </span>
          </div>
        </div>
        {onNavigate && (
          <button
            type="button"
            onClick={onNavigate}
            className="md:hidden p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            aria-label="Close navigation menu"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Navigation Links */}
      <div className="flex-1 overflow-y-auto py-5 px-3.5">
        <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-3 px-3">
          Workspace
        </p>
        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={onNavigate}
                className={({ isActive }) =>
                  `relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group ${
                    isActive
                      ? 'bg-primary-600/20 text-white shadow-xs ring-1 ring-primary-500/35'
                      : 'text-slate-300/80 hover:text-white hover:bg-primary-900/40'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-accent-500" />
                    )}
                    <Icon
                      size={18}
                      className={
                        isActive
                          ? 'text-accent-400 shrink-0'
                          : 'text-slate-400 group-hover:text-primary-300 shrink-0 transition-colors'
                      }
                    />
                    <span className="truncate">{item.name}</span>
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* PWA Install Card & User Summary */}
      <div className="p-3.5 border-t border-primary-900/50 space-y-3 shrink-0">
        {canInstall && (
          <button
            type="button"
            onClick={promptInstall}
            className="w-full flex items-center gap-3 p-3 rounded-xl bg-gradient-to-r from-primary-600/25 to-accent-500/20 hover:from-primary-600/35 hover:to-accent-500/30 border border-accent-500/35 text-left transition-all cursor-pointer group"
          >
            <div className="w-8 h-8 rounded-lg bg-accent-500 text-white flex items-center justify-center shrink-0 shadow-sm group-hover:scale-105 transition-transform">
              <Download className="w-4 h-4" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-white flex items-center gap-1">
                Install SJC Hub <Sparkles className="w-3 h-3 text-accent-300" />
              </p>
              <p className="text-[11px] text-primary-100/70 truncate">Add to home screen / desktop</p>
            </div>
          </button>
        )}

        {isInstalled && (
          <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs font-medium">
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            <span>App installed (PWA mode)</span>
          </div>
        )}

        <div className="bg-primary-950/90 border border-primary-900/60 rounded-xl p-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-white text-sm font-bold shrink-0 shadow-sm">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-white truncate">{user?.name}</p>
              <span
                className={`inline-block mt-0.5 px-2 py-0.5 text-[10px] font-semibold rounded-md border ${roleMeta.badge}`}
              >
                {roleMeta.label}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const Sidebar = ({ mobileOpen, onClose }) => {
  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside className="w-64 border-r border-slate-800/80 hidden md:flex flex-col fixed inset-y-0 left-0 z-30">
        <SidebarContent />
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs animate-fade-in"
            onClick={onClose}
          />
          <aside className="relative w-72 max-w-[85vw] h-full z-10 shadow-2xl border-r border-slate-800 animate-fade-in">
            <SidebarContent onNavigate={onClose} />
          </aside>
        </div>
      )}
    </>
  );
};

export default Sidebar;
