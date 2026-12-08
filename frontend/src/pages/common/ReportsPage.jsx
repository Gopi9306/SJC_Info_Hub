import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { BookOpen, TrendingUp, Layers, FileText, CheckCircle } from 'lucide-react';
import api from '../../services/api';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const COLORS = ['#007fff', '#f97316', '#38bdf8', '#fb923c', '#005bb5'];

const ReportsPage = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const [stats, setStats] = useState({
    totalCategories: 0,
    totalPosts: 0,
    activePosts: 0,
    postsByCategory: [],
  });

  useEffect(() => {
    const fetchReportData = async () => {
      try {
        // Fetch categories user has access to
        const [catRes, postRes] = await Promise.all([
          api.get('/categories'),
          api.get('/posts')
        ]);

        const categories = catRes.data;
        const posts = postRes.data;

        // Process Category Post distribution
        const catMap = {};
        let activePostCount = 0;

        posts.forEach(post => {
          if (post.status === 'Active') activePostCount++;
          
          const catName = post.category?.name || 'Uncategorized';
          if (!catMap[catName]) catMap[catName] = 0;
          catMap[catName]++;
        });

        const postsByCategory = Object.keys(catMap).map(key => ({
          name: key,
          value: catMap[key]
        })).sort((a, b) => b.value - a.value);

        setStats({
          totalCategories: categories.length,
          totalPosts: posts.length,
          activePosts: activePostCount,
          postsByCategory: postsByCategory
        });

      } catch (err) {
        setError(err.response?.data?.message || 'Failed to generate report data.');
      } finally {
        setLoading(false);
      }
    };
    fetchReportData();
  }, [user]);

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-primary-600" /> Administrative Reports
          </h1>
          <p className="text-slate-500 text-sm mt-1">Analytical overview of your portals and content performance.</p>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 text-red-600 p-4 rounded-xl border border-red-100">{error}</div>
      )}

      {loading ? (
        <div className="p-8 text-center text-slate-500">Compiling statistics...</div>
      ) : (
        <div className="space-y-6">
          {/* Top Stat Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                <Layers className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-500">Accessible Categories</p>
                <h3 className="text-2xl font-bold text-slate-900">{stats.totalCategories}</h3>
              </div>
            </div>
            
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <FileText className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-500">Total Authored Posts</p>
                <h3 className="text-2xl font-bold text-slate-900">{stats.totalPosts}</h3>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
                <CheckCircle className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-500">Currently Active Posts</p>
                <h3 className="text-2xl font-bold text-slate-900">{stats.activePosts}</h3>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Bar Chart */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
              <h3 className="font-bold text-slate-800 mb-6 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-primary-500" /> Posts Distribution per Category
              </h3>
              {stats.postsByCategory.length > 0 ? (
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={stats.postsByCategory} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748B' }} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748B' }} />
                      <RechartsTooltip 
                        cursor={{ fill: '#F1F5F9' }}
                        contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                      />
                      <Bar dataKey="value" fill="#007fff" radius={[4, 4, 0, 0]} barSize={40} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="h-72 flex items-center justify-center text-slate-400 text-sm">Not enough data to display chart.</div>
              )}
            </div>

            {/* Pie Chart */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
              <h3 className="font-bold text-slate-800 mb-6">Category Contribution Breakdown</h3>
              {stats.postsByCategory.length > 0 ? (
                 <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={stats.postsByCategory}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {stats.postsByCategory.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <RechartsTooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="h-72 flex items-center justify-center text-slate-400 text-sm">Not enough data to display chart.</div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReportsPage;
