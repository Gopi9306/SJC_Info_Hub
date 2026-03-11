import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Link } from 'react-router-dom';
import { Users, FileText, Layout, Layers, Bell } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import api from '../../services/api';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
     users: null,
     departments: null,
     classrooms: null,
     posts: null
  });
  
  const [recentPosts, setRecentPosts] = useState([]);
  const [recentNotifications, setRecentNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  // Mock chart data representing analytics
  const data = [
    { name: 'Jan', posts: 12 },
    { name: 'Feb', posts: 19 },
    { name: 'Mar', posts: 3 },
    { name: 'Apr', posts: 5 },
    { name: 'May', posts: 2 },
    { name: 'Jun', posts: 23 },
  ];

  useEffect(() => {
    // In a real application, fetch dashboard stats directly
    // This is a placeholder initialization fetching individual endpoint counts
    const fetchDashboardData = async () => {
      try {
        if (user?.role === 'Admin') {
          // Promise.all to fetch counts
           const [depts, classrooms, usersRes, postsRes] = await Promise.all([
             api.get('/departments'),
             api.get('/classrooms'),
             api.get('/users'),
             api.get('/posts')
           ]);
           setStats(prev => ({
             ...prev, 
             departments: depts.data.length,
             classrooms: classrooms.data.length,
             users: usersRes.data.length,
             posts: postsRes.data.length
           }));
        } else {
           // Fetch actual posts and notifications for non-admins (staff/students)
           const [postsRes, notifRes] = await Promise.all([
             api.get('/posts'),
             api.get('/notifications')
           ]);
           
           // Latest 3 posts for quick view
           setRecentPosts(postsRes.data.slice(0, 3));
           
           // Notifications states
           setRecentNotifications(notifRes.data);
           setUnreadCount(notifRes.data.filter(n => !n.isRead).length);
        }
      } catch (err) {
        console.error(err);
      }
    };
    if (user) {
       fetchDashboardData();
    }
  }, [user]);

  const StatCard = ({ title, value, icon, color }) => (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 flex items-start gap-4 hover:shadow-lg hover:-translate-y-1 hover:border-slate-200 transition-all duration-300">
      <div className={`p-4 rounded-xl ${color}`}>
        {icon}
      </div>
      <div>
        <p className="text-sm font-medium text-slate-500 mb-1">{title}</p>
        <h3 className="text-2xl font-bold text-slate-800">{value}</h3>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Welcome back, {user?.name}!</h1>
        <p className="text-slate-500 mt-1">Here is the latest overview of the platform operations.</p>
      </div>

      {user?.role === 'Admin' && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard 
              title="Total Users" 
              value={stats.users !== null ? stats.users : "Load..."} 
              icon={<Users className="w-6 h-6 text-blue-600" />} 
              color="bg-blue-50 text-blue-600"
            />
            <StatCard 
              title="Departments" 
              value={stats.departments !== null ? stats.departments : "Load..."} 
              icon={<Layout className="w-6 h-6 text-emerald-600" />} 
              color="bg-emerald-50"
            />
            <StatCard 
              title="Classrooms" 
              value={stats.classrooms !== null ? stats.classrooms : "Load..."} 
              icon={<Layers className="w-6 h-6 text-purple-600" />} 
              color="bg-purple-50"
            />
            <StatCard 
              title="Total Posts" 
              value={stats.posts !== null ? stats.posts : "Load..."} 
              icon={<FileText className="w-6 h-6 text-amber-600" />} 
              color="bg-amber-50"
            />
          </div>

          <div className="grid grid-cols-1 gap-6 mt-8">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="font-bold text-slate-800">Platform Activity</h3>
              </div>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 13}} />
                    <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 13}} />
                    <Tooltip cursor={{fill: '#f8fafc'}} contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
                    <Bar dataKey="posts" fill="#0ea5e9" radius={[4, 4, 0, 0]} maxBarSize={40} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </>
      )}

      {user?.role !== 'Admin' && (
         <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-primary-600 rounded-2xl p-6 text-white shadow-lg shadow-primary-500/30 flex flex-col justify-between">
               <div>
                  <h3 className="text-xl font-bold mb-2">Latest Staff Posts</h3>
                  <p className="opacity-80 text-sm mb-4">Dynamically drawn from your categories.</p>
                  
                  <div className="space-y-3 mb-6">
                    {recentPosts.length > 0 ? recentPosts.map(post => (
                       <div key={post._id} className="bg-white/10 rounded-lg p-3 border border-white/20">
                          <p className="font-semibold text-sm line-clamp-1">{post.title}</p>
                          <p className="text-xs text-white/70 mt-1 line-clamp-1">{post.description || 'No description provided.'}</p>
                       </div>
                    )) : (
                       <div className="bg-white/10 rounded-lg p-3 border border-white/20">
                          <p className="text-sm font-medium">No recent posts found.</p>
                       </div>
                    )}
                  </div>
               </div>
               
               <Link to="/student/calendar" className="bg-white block text-center text-primary-600 px-4 py-3 rounded-lg text-sm font-bold w-full uppercase tracking-wide hover:bg-slate-50 transition-colors mt-auto">
                 View Schedule Calendar
               </Link>
            </div>

            <Link to="/student/notifications" className="bg-white block rounded-2xl shadow-sm border border-slate-100 p-6 md:col-span-2 hover:shadow-md hover:border-slate-200 transition-all cursor-pointer group">
               <div className="flex justify-between items-start mb-6">
                 <h3 className="font-bold text-slate-800 flex items-center gap-2 group-hover:text-primary-600 transition-colors">
                   <Bell className="w-5 h-5 text-primary-500" /> Recent Important Updates
                 </h3>
                 {unreadCount > 0 && (
                   <span className="bg-rose-100 text-rose-600 px-3 py-1 rounded-full text-xs font-bold">
                     {unreadCount} Unread
                   </span>
                 )}
               </div>

               {recentNotifications.length > 0 ? (
                  <div className="space-y-4">
                     {recentNotifications.slice(0, 3).map(notif => (
                        <div key={notif._id} className="flex gap-3 pb-4 border-b border-slate-50 last:border-0 last:pb-0">
                           <div className={`w-2 h-2 mt-1.5 rounded-full flex-shrink-0 ${notif.isRead ? 'bg-slate-300' : 'bg-primary-500'}`}></div>
                           <div>
                              <p className={`text-sm ${notif.isRead ? 'text-slate-500 font-medium' : 'text-slate-800 font-bold'}`}>
                                 {notif.message}
                              </p>
                              {notif.post && <p className="text-xs text-slate-400 line-clamp-1 mt-1">{notif.post.title}</p>}
                           </div>
                        </div>
                     ))}
                  </div>
               ) : (
                  <div className="flex flex-col items-center justify-center py-8">
                     <Bell className="w-8 h-8 text-slate-200 mb-2" />
                     <p className="text-slate-500 text-sm">You have 0 unread alerts. You're completely caught up!</p>
                  </div>
               )}
            </Link>
         </div>
      )}
    </div>
  );
};

export default Dashboard;
