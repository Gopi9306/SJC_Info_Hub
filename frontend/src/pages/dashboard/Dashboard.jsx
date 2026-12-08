import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Link } from 'react-router-dom';
import {
  Users,
  FileText,
  Layout,
  Layers,
  Bell,
  Calendar,
  Download,
  ArrowUpRight,
  Briefcase,
  GraduationCap,
  BookOpen,
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import api from '../../services/api';

const Dashboard = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    users: 0,
    departments: 0,
    classrooms: 0,
    posts: 0,
  });
  const [monthlyActivity, setMonthlyActivity] = useState([]);
  const [recentPosts, setRecentPosts] = useState([]);
  const [recentNotifications, setRecentNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const fetchDashboardData = async () => {
      setLoading(true);
      try {
        if (user?.role === 'Admin') {
          const [depts, classrooms, usersRes, postsRes] = await Promise.all([
            api.get('/departments'),
            api.get('/classrooms'),
            api.get('/users'),
            api.get('/posts'),
          ]);

          setStats({
            departments: depts.data.length,
            classrooms: classrooms.data.length,
            users: usersRes.data.length,
            posts: postsRes.data.length,
          });

          // Build real 6-month post activity series from posts.createdAt
          const now = new Date();
          const buckets = [];
          for (let i = 5; i >= 0; i--) {
            const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
            buckets.push({
              key: `${d.getFullYear()}-${d.getMonth()}`,
              name: d.toLocaleString('default', { month: 'short' }),
              posts: 0,
            });
          }
          postsRes.data.forEach((post) => {
            const created = new Date(post.createdAt);
            const key = `${created.getFullYear()}-${created.getMonth()}`;
            const target = buckets.find((b) => b.key === key);
            if (target) target.posts += 1;
          });
          setMonthlyActivity(buckets);
          setRecentPosts(postsRes.data.slice(0, 4));
        } else {
          const [postsRes, notifRes] = await Promise.all([
            api.get('/posts'),
            api.get('/notifications'),
          ]);
          setRecentPosts(postsRes.data.slice(0, 4));
          setRecentNotifications(notifRes.data);
          setUnreadCount(notifRes.data.filter((n) => !n.isRead).length);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchDashboardData();
    }
  }, [user]);

  const StatCard = ({ title, value, icon, color, to }) => (
    <Link
      to={to}
      className="bg-white rounded-2xl shadow-2xs border border-slate-200/80 p-5 sm:p-6 flex items-center justify-between gap-4 hover:shadow-md hover:border-primary-200 transition-all duration-200 group"
    >
      <div className="flex items-center gap-4">
        <div className={`p-3.5 rounded-xl ${color} shrink-0`}>{icon}</div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
            {title}
          </p>
          {loading ? (
            <div className="h-7 w-14 bg-slate-200 rounded-md animate-pulse" />
          ) : (
            <h3 className="text-2xl font-extrabold text-slate-900">{value}</h3>
          )}
        </div>
      </div>
      <ArrowUpRight className="w-4 h-4 text-slate-300 group-hover:text-primary-600 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0" />
    </Link>
  );

  const getQuickActions = () => {
    switch (user?.role) {
      case 'COIM':
        return [
          { title: 'Common Categories', desc: 'Manage college-wide notice streams', to: '/common/categories', icon: Layers, color: 'text-violet-600 bg-violet-50' },
          { title: 'My Posts', desc: 'Review or edit your published posts', to: '/common/posts', icon: FileText, color: 'text-primary-600 bg-primary-50' },
          { title: 'Reports', desc: 'View analytics and content summary', to: '/reports', icon: BookOpen, color: 'text-emerald-600 bg-emerald-50' },
        ];
      case 'DIM':
        return [
          { title: 'Dept Categories', desc: 'Manage departmental info streams', to: '/department/categories', icon: Briefcase, color: 'text-primary-600 bg-primary-50' },
          { title: 'My Posts', desc: 'Review or edit your published posts', to: '/department/posts', icon: FileText, color: 'text-indigo-600 bg-indigo-50' },
          { title: 'Reports', desc: 'View departmental content analytics', to: '/reports', icon: BookOpen, color: 'text-emerald-600 bg-emerald-50' },
        ];
      case 'CLIM':
        return [
          { title: 'Class Categories', desc: 'Manage classroom updates & deadlines', to: '/classroom/categories', icon: GraduationCap, color: 'text-amber-600 bg-amber-50' },
          { title: 'My Posts', desc: 'Review or edit your published posts', to: '/classroom/posts', icon: FileText, color: 'text-primary-600 bg-primary-50' },
          { title: 'Reports', desc: 'View classroom post distribution', to: '/reports', icon: BookOpen, color: 'text-emerald-600 bg-emerald-50' },
        ];
      default:
        return [
          { title: 'Common Info', desc: 'Campus circulars & events', to: '/common/categories', icon: Layers, color: 'text-primary-600 bg-primary-50' },
          { title: 'Schedule', desc: 'Saved deadlines & reminders', to: '/student/calendar', icon: Calendar, color: 'text-violet-600 bg-violet-50' },
          { title: 'Downloads', desc: 'Study materials & documents', to: '/student/downloads', icon: Download, color: 'text-emerald-600 bg-emerald-50' },
        ];
    }
  };

  return (
    <div className="space-y-6">
      {/* Executive Greeting Banner */}
      <div className="bg-gradient-to-r from-[#061529] via-[#0c2d57] to-primary-800 rounded-2xl p-6 sm:p-7 text-white shadow-lg border border-primary-900/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative overflow-hidden">
        <div className="absolute -right-12 -top-12 w-48 h-48 rounded-full bg-accent-500/20 blur-2xl pointer-events-none" />
        <div className="relative z-10">
          <p className="text-xs font-semibold uppercase tracking-widest text-accent-300 mb-1">
            {user?.role} Overview
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Welcome back, {user?.name}
          </h1>
          <p className="text-primary-100/80 text-sm mt-1">
            {user?.role === 'Admin'
              ? 'Monitor institution users, departments, classrooms, and platform activity.'
              : 'Stay aligned with the latest announcements, materials, and upcoming milestones.'}
          </p>
        </div>
        {user?.role === 'Admin' && (
          <Link
            to="/admin/users/create"
            className="relative z-10 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-accent-500 hover:bg-accent-600 text-white text-sm font-semibold transition-colors shrink-0 shadow-sm"
          >
            Add New User <ArrowUpRight className="w-4 h-4" />
          </Link>
        )}
      </div>

      {user?.role === 'Admin' && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            <StatCard
              title="Total Users"
              value={stats.users}
              to="/admin/users"
              icon={<Users className="w-6 h-6 text-primary-600" />}
              color="bg-primary-50"
            />
            <StatCard
              title="Departments"
              value={stats.departments}
              to="/admin/sections"
              icon={<Layout className="w-6 h-6 text-accent-600" />}
              color="bg-accent-50"
            />
            <StatCard
              title="Classrooms"
              value={stats.classrooms}
              to="/admin/sections"
              icon={<Layers className="w-6 h-6 text-primary-600" />}
              color="bg-primary-50"
            />
            <StatCard
              title="Total Posts"
              value={stats.posts}
              to="/reports"
              icon={<FileText className="w-6 h-6 text-accent-600" />}
              color="bg-accent-50"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-white rounded-2xl shadow-2xs border border-slate-200/80 p-6">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="font-bold text-slate-900">Publishing Activity</h3>
                  <p className="text-xs text-slate-500 mt-0.5">Posts created over the last 6 months</p>
                </div>
              </div>
              <div className="h-72 w-full">
                {loading ? (
                  <div className="h-full w-full bg-slate-100 rounded-xl animate-pulse" />
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={monthlyActivity}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                      <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                      <Tooltip
                        cursor={{ fill: '#f8fafc' }}
                        contentStyle={{
                          borderRadius: '12px',
                          border: '1px solid #e2e8f0',
                          boxShadow: '0 10px 25px -5px rgb(0 0 0 / 0.08)',
                        }}
                      />
                      <Bar dataKey="posts" fill="#007fff" radius={[6, 6, 0, 0]} maxBarSize={42} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-2xs border border-slate-200/80 p-6 flex flex-col">
              <h3 className="font-bold text-slate-900 mb-1">Recent Posts</h3>
              <p className="text-xs text-slate-500 mb-4">Latest publications across portals</p>
              <div className="space-y-3 flex-1">
                {loading ? (
                  [1, 2, 3].map((n) => (
                    <div key={n} className="h-14 bg-slate-100 rounded-xl animate-pulse" />
                  ))
                ) : recentPosts.length === 0 ? (
                  <p className="text-sm text-slate-500 py-8 text-center">No posts published yet.</p>
                ) : (
                  recentPosts.map((post) => {
                    const catType = post.category?.type || 'common';
                    const targetPath = post.category?._id
                      ? `/${catType}/categories/${post.category._id}`
                      : '/admin/sections';
                    return (
                      <Link
                        key={post._id}
                        to={targetPath}
                        className="block p-3 rounded-xl border border-slate-100 hover:border-primary-200 hover:bg-primary-50/30 transition-colors"
                      >
                        <p className="text-sm font-semibold text-slate-900 line-clamp-1">{post.title}</p>
                        <p className="text-xs text-slate-500 mt-0.5 truncate">
                          {post.category?.name || 'General'} · {new Date(post.createdAt).toLocaleDateString()}
                        </p>
                      </Link>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </>
      )}

      {user?.role !== 'Admin' && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {getQuickActions().map((action) => {
              const Icon = action.icon;
              return (
                <Link
                  key={action.title}
                  to={action.to}
                  className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs hover:shadow-md hover:border-primary-200 transition-all flex items-center gap-4 group"
                >
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${action.color}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-slate-900 group-hover:text-primary-600 transition-colors">
                      {action.title}
                    </p>
                    <p className="text-xs text-slate-500 truncate mt-0.5">{action.desc}</p>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-slate-300 group-hover:text-primary-600 shrink-0" />
                </Link>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="bg-gradient-to-br from-primary-600 via-primary-700 to-[#074a8f] rounded-2xl p-6 text-white shadow-lg shadow-primary-600/20 flex flex-col justify-between relative overflow-hidden">
              <div className="absolute -right-10 -bottom-10 w-36 h-36 rounded-full bg-accent-500/25 blur-2xl pointer-events-none" />
              <div className="relative z-10">
                <h3 className="text-lg font-bold mb-1">Latest Posts</h3>
                <p className="text-primary-100 text-xs mb-4">Recent updates from your accessible streams</p>

                <div className="space-y-2.5 mb-6">
                  {loading ? (
                    [1, 2, 3].map((n) => (
                      <div key={n} className="h-14 bg-white/10 rounded-xl animate-pulse" />
                    ))
                  ) : recentPosts.length > 0 ? (
                    recentPosts.slice(0, 3).map((post) => {
                      const catType = post.category?.type || 'common';
                      const to = post.category?._id
                        ? `/${catType}/categories/${post.category._id}`
                        : '/dashboard';
                      return (
                        <Link
                          key={post._id}
                          to={to}
                          className="block bg-white/10 hover:bg-white/20 rounded-xl p-3 border border-white/15 transition-colors"
                        >
                          <p className="font-semibold text-sm line-clamp-1">{post.title}</p>
                          <p className="text-xs text-white/75 mt-0.5 line-clamp-1">
                            {post.description || post.category?.name || 'View details'}
                          </p>
                        </Link>
                      );
                    })
                  ) : (
                    <div className="bg-white/10 rounded-xl p-4 border border-white/15 text-sm">
                      No recent posts available.
                    </div>
                  )}
                </div>
              </div>

              <Link
                to={user?.role === 'Student' ? '/student/calendar' : `/${user?.role === 'COIM' ? 'common' : user?.role === 'DIM' ? 'department' : 'classroom'}/categories`}
                className="relative z-10 bg-accent-500 text-center text-white px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider hover:bg-accent-600 transition-colors shadow-sm"
              >
                {user?.role === 'Student' ? 'View Schedule Calendar' : 'Open Categories'}
              </Link>
            </div>

            <div className="bg-white rounded-2xl shadow-2xs border border-slate-200/80 p-6 lg:col-span-2 flex flex-col">
              <div className="flex justify-between items-center mb-5">
                <h3 className="font-bold text-slate-900 flex items-center gap-2">
                  <Bell className="w-5 h-5 text-primary-600" /> Recent Important Updates
                </h3>
                {unreadCount > 0 && (
                  <span className="bg-accent-100 text-accent-700 px-3 py-1 rounded-full text-xs font-bold">
                    {unreadCount} Unread
                  </span>
                )}
              </div>

              {loading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((n) => (
                    <div key={n} className="h-14 bg-slate-100 rounded-xl animate-pulse" />
                  ))}
                </div>
              ) : recentNotifications.length > 0 ? (
                <div className="space-y-3 flex-1">
                  {recentNotifications.slice(0, 4).map((notif) => (
                    <div
                      key={notif._id}
                      className={`flex gap-3 p-3.5 rounded-xl border ${
                        notif.isRead
                          ? 'bg-white border-slate-100'
                          : 'bg-primary-50/40 border-primary-100'
                      }`}
                    >
                      <div
                        className={`w-2 h-2 mt-1.5 rounded-full shrink-0 ${
                          notif.isRead ? 'bg-slate-300' : 'bg-primary-600'
                        }`}
                      />
                      <div className="min-w-0 flex-1">
                        <p
                          className={`text-sm ${
                            notif.isRead ? 'text-slate-600 font-medium' : 'text-slate-900 font-semibold'
                          }`}
                        >
                          {notif.message}
                        </p>
                        {notif.post?.title && (
                          <p className="text-xs text-slate-500 truncate mt-0.5">{notif.post.title}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-10 text-center flex-1">
                  <Bell className="w-8 h-8 text-slate-300 mb-2" />
                  <p className="text-slate-500 text-sm">You have 0 unread alerts. You are all caught up!</p>
                </div>
              )}

              {user?.role === 'Student' && (
                <div className="mt-4 pt-4 border-t border-slate-100 text-right">
                  <Link
                    to="/student/notifications"
                    className="text-xs font-bold text-primary-600 hover:text-primary-700 inline-flex items-center gap-1"
                  >
                    Open Notifications Center <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Dashboard;
