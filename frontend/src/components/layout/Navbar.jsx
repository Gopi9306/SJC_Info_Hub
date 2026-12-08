import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { usePWA } from '../../context/PWAContext';
import { ROLE_META } from '../../config/navigation';
import { LogOut, Bell, User as UserIcon, Menu, Wifi, WifiOff, CheckCircle2, ArrowRight } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../../services/api';
import ConfirmModal from '../ui/ConfirmModal';
import { InstallAppButton } from '../pwa/PWABanners';

const Navbar = ({ onOpenMenu }) => {
  const { user, logout } = useAuth();
  const { isOnline } = usePWA();
  const navigate = useNavigate();

  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [showNotifPopover, setShowNotifPopover] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const popoverRef = useRef(null);

  const roleMeta = ROLE_META[user?.role] || { portalTitle: 'SJC Hub' };

  useEffect(() => {
    let active = true;
    if (user && user.role !== 'Admin') {
      api
        .get('/notifications')
        .then((res) => {
          if (active && Array.isArray(res.data)) {
            setNotifications(res.data);
          }
        })
        .catch(() => {});
    }
    return () => {
      active = false;
    };
  }, [user]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (popoverRef.current && !popoverRef.current.contains(event.target)) {
        setShowNotifPopover(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const unreadNotifications = notifications.filter((n) => !n.isRead);
  const unreadCount = unreadNotifications.length;

  const handleLogout = () => {
    setShowLogoutModal(false);
    logout();
    navigate('/login');
  };

  return (
    <header className="bg-white/85 backdrop-blur-md border-b border-slate-200/80 h-16 flex items-center justify-between px-4 sm:px-6 lg:px-8 z-20 sticky top-0">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMenu}
          className="md:hidden p-2 -ml-1 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-colors"
          aria-label="Open navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2.5 md:hidden">
          <img src="/sjc-logo.png" alt="SJC Hub" className="w-7 h-7 object-contain rounded-md" />
          <span className="font-bold text-slate-900 text-base tracking-tight">SJC HUB</span>
        </div>

        <div className="hidden md:flex items-center gap-3">
          <h2 className="text-lg font-bold text-slate-900 tracking-tight truncate">
            {roleMeta.portalTitle}
          </h2>
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
              isOnline
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200/80'
                : 'bg-amber-50 text-amber-700 border-amber-200/80'
            }`}
          >
            {isOnline ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
            {isOnline ? 'Online' : 'Offline'}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <InstallAppButton compact className="hidden sm:inline-flex" />

        {user?.role !== 'Admin' && (
          <div className="relative" ref={popoverRef}>
            <button
              type="button"
              onClick={() => setShowNotifPopover((prev) => !prev)}
              className="p-2 text-slate-500 hover:text-primary-600 bg-slate-100/80 hover:bg-primary-50 rounded-xl transition-colors relative"
              aria-label="Notifications"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 bg-accent-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-white">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>

            {showNotifPopover && (
              <div className="absolute right-0 mt-2 w-80 max-w-[90vw] bg-white rounded-2xl shadow-2xl border border-slate-200/80 overflow-hidden z-40 animate-scale-in">
                <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
                  <span className="text-sm font-bold text-slate-900">Notifications</span>
                  <span className="text-xs font-semibold text-primary-600">
                    {unreadCount} unread
                  </span>
                </div>
                <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                  {notifications.length === 0 ? (
                    <div className="py-8 px-4 text-center">
                      <CheckCircle2 className="w-7 h-7 text-slate-300 mx-auto mb-2" />
                      <p className="text-xs text-slate-500">You are all caught up.</p>
                    </div>
                  ) : (
                    notifications.slice(0, 4).map((notif) => (
                      <div
                        key={notif._id}
                        className={`px-4 py-3 text-left ${
                          notif.isRead ? 'bg-white opacity-75' : 'bg-primary-50/40'
                        }`}
                      >
                        <p className="text-xs font-semibold text-slate-800 line-clamp-2">
                          {notif.message}
                        </p>
                        {notif.post?.title && (
                          <p className="text-[11px] text-slate-500 mt-1 truncate">
                            {notif.post.title}
                          </p>
                        )}
                      </div>
                    ))
                  )}
                </div>
                {user?.role === 'Student' && (
                  <Link
                    to="/student/notifications"
                    onClick={() => setShowNotifPopover(false)}
                    className="flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-bold text-primary-600 bg-slate-50 hover:bg-primary-50 border-t border-slate-100 transition-colors"
                  >
                    Open Notifications Center <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                )}
              </div>
            )}
          </div>
        )}

        <div className="flex items-center gap-2.5 sm:border-l sm:pl-3 border-slate-200/80">
          <div className="w-9 h-9 bg-gradient-to-br from-primary-50 to-accent-50 text-primary-700 border border-primary-200/80 rounded-full flex items-center justify-center font-bold text-sm shadow-2xs">
            {user?.name?.charAt(0).toUpperCase() || <UserIcon className="w-4 h-4" />}
          </div>
          <div className="hidden md:block text-sm leading-tight mr-1">
            <p className="font-semibold text-slate-900">{user?.name}</p>
            <p className="text-[11px] font-medium text-slate-500">{user?.role}</p>
          </div>
          <button
            type="button"
            onClick={() => setShowLogoutModal(true)}
            className="p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600 rounded-xl transition-colors"
            title="Logout"
            aria-label="Logout"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>

      <ConfirmModal
        open={showLogoutModal}
        title="Confirm Logout"
        description="Are you sure you want to sign out of SJC Hub? You will need to sign in again to access your portal."
        confirmLabel="Logout"
        variant="danger"
        onConfirm={handleLogout}
        onCancel={() => setShowLogoutModal(false)}
      />
    </header>
  );
};

export default Navbar;
