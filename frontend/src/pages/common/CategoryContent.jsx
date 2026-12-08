import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ArrowLeft, Search, Plus, Filter, FileText, Download, Link as LinkIcon, Trash2, Calendar, File, Eye, X, Edit2 } from 'lucide-react';
import api from '../../services/api';
import ConfirmModal from '../../components/ui/ConfirmModal';
import { useToast } from '../../context/ToastContext';

const CategoryContent = () => {
  const { categoryId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedYear, setSelectedYear] = useState('All');
  const [selectedCourse, setSelectedCourse] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [categoryDetails, setCategoryDetails] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Helper mapping
  const YEAR_OPTIONS = [
    { label: 'All Years', value: 'All' },
    { label: '1st Year (Sem 1-2)', value: '1' },
    { label: '2nd Year (Sem 3-4)', value: '2' },
    { label: '3rd Year (Sem 5-6)', value: '3' },
    { label: '4th Year (Sem 7-8)', value: '4' },
  ];

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
         const catRes = await api.get(`/categories/${categoryId}`);
         setCategoryDetails(catRes.data);

         const { data } = await api.get('/posts');
         // Filter for current category view
         const categoryPosts = data.filter(p => p.category && p.category._id === categoryId);
         setPosts(categoryPosts);
      } catch (error) {
         console.error('Failed to fetch data', error);
      } finally {
         setLoading(false);
      }
    };
    fetchData();
  }, [categoryId]);

  const confirmDeletePost = async () => {
     if (!deleteTarget) return;
     setDeleting(true);
     try {
        await api.delete(`/posts/${deleteTarget._id}`);
        setPosts(prev => prev.filter(p => p._id !== deleteTarget._id));
        toast.success('Post deleted');
        setDeleteTarget(null);
     } catch (error) {
        console.error("Failed to delete post:", error);
        toast.error("Failed to delete post. Check permissions.");
     } finally {
        setDeleting(false);
     }
  };

  const handleSaveReminder = async (postId) => {
     try {
       await api.put(`/auth/reminders/${postId}`);
       toast.success('Reminder synced to your calendar');
     } catch (err) {
       console.error("Failed to sync reminder with server:", err);
     }
  };

  // Derived dynamic lists
  const availableCourses = [...new Set(posts.map(p => p.subject).filter(Boolean))];

  const filteredPosts = posts.filter(p => {
    // Search match
    const matchesSearch = (p.title || '').toLowerCase().includes(search.toLowerCase());
    
    // Year match (using classroom semester if it exists)
    let matchesYear = true;
    if (categoryDetails?.type === 'department' && selectedYear !== 'All' && p.classroom && p.classroom.semester) {
        const sem = Number(p.classroom.semester);
        if (selectedYear === '1' && (sem > 2)) matchesYear = false;
        if (selectedYear === '2' && (sem < 3 || sem > 4)) matchesYear = false;
        if (selectedYear === '3' && (sem < 5 || sem > 6)) matchesYear = false;
        if (selectedYear === '4' && (sem < 7 || sem > 8)) matchesYear = false;
    }

    // Course match
    let matchesCourse = true;
    if (categoryDetails?.type === 'classroom' && selectedCourse !== 'All') {
        if (p.subject !== selectedCourse) matchesCourse = false;
    }

    // Status match
    const matchesStatus = selectedStatus === 'All' || p.status === selectedStatus;

    return matchesSearch && matchesYear && matchesCourse && matchesStatus;
  });

  // Formatting helper
  const formatDate = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  const generateGoogleCalendarUrl = (post) => {
     let start = new Date(post.eventDate || post.deadline || Date.now());
     let end = new Date(post.deadline || post.eventDate || Date.now());
     
     // add 1 day to end for Google Calendar full-day event exclusivity
     if (start.toDateString() === end.toDateString() || end < start) {
       end = new Date(start);
       end.setDate(end.getDate() + 1);
     } else {
       // If it's a real deadline, also add one day so it includes the full end date
       end.setDate(end.getDate() + 1);
     }
     
     const formatGoogleDate = (date) => {
       const iso = date.toISOString();
       return iso.split('T')[0].replace(/-/g, ''); // YYYYMMDD
     };
     
     const dates = `${formatGoogleDate(start)}/${formatGoogleDate(end)}`;
     const text = encodeURIComponent(post.title || 'Event');
     const details = encodeURIComponent(post.description || '');
     const location = encodeURIComponent(post.location || '');
     
     return `https://www.google.com/calendar/render?action=TEMPLATE&text=${text}&dates=${dates}&details=${details}&location=${location}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <button onClick={() => navigate(-1)} className="p-2 hover:bg-slate-200 bg-slate-100 text-slate-600 rounded-full transition-colors group">
          <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
        </button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            {categoryDetails?.name || 'Category Posts'}
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            {categoryDetails?.description || 'Review the historical log of information published underneath this stream.'}
          </p>
        </div>
        
        {user?.role !== 'Student' && (
          <Link to={`${location.pathname}/create`} className="bg-primary-600 hover:bg-primary-700 text-white px-4 py-2.5 rounded-xl text-sm font-semibold flex items-center shadow-sm gap-2 transition-colors">
            <Plus className="w-4 h-4" /> Create Post
          </Link>
        )}
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-5 border-b border-slate-200 flex flex-col md:flex-row gap-4 justify-between items-center bg-slate-50/50">
          <div className="relative w-full md:w-96">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search posts by title..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all"
            />
          </div>
          <div className="flex gap-2 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
             {categoryDetails?.type === 'department' && (
               <select
                 value={selectedYear}
                 onChange={(e) => setSelectedYear(e.target.value)}
                 className="px-4 py-2 border border-slate-200 text-slate-600 font-medium text-sm rounded-lg hover:bg-slate-50 bg-white shadow-sm transition-colors outline-none cursor-pointer"
               >
                 {YEAR_OPTIONS.map(opt => (
                   <option key={opt.value} value={opt.value}>{opt.label}</option>
                 ))}
               </select>
             )}

             {categoryDetails?.type === 'classroom' && availableCourses.length > 0 && (
               <select
                 value={selectedCourse}
                 onChange={(e) => setSelectedCourse(e.target.value)}
                 className="px-4 py-2 border border-slate-200 text-slate-600 font-medium text-sm rounded-lg hover:bg-slate-50 bg-white shadow-sm transition-colors outline-none cursor-pointer max-w-[200px] truncate"
               >
                 <option value="All">All Courses</option>
                 {availableCourses.map(course => (
                   <option key={course} value={course}>{course}</option>
                 ))}
               </select>
             )}
             
             <select
               value={selectedStatus}
               onChange={(e) => setSelectedStatus(e.target.value)}
               className="px-4 py-2 border border-slate-200 text-slate-600 font-medium text-sm rounded-lg hover:bg-slate-50 bg-white shadow-sm transition-colors outline-none cursor-pointer"
               aria-label="Filter post status"
             >
               <option value="All">All Statuses</option>
               <option value="Active">Active</option>
               <option value="Archived">Archived</option>
             </select>
          </div>
        </div>

        <div className="overflow-x-auto min-h-[400px]">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                <th className="px-6 py-4 w-[40%]">Announcement Title</th>
                <th className="px-6 py-4">Uploaded By</th>
                <th className="px-6 py-4">Creation Date</th>
                <th className="px-6 py-4 text-center">Attachments</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                 <tr>
                    <td colSpan="5" className="text-center py-12 text-slate-500">
                       <div className="w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                       Loading posts...
                    </td>
                 </tr>
              ) : filteredPosts.length === 0 ? (
                 <tr>
                    <td colSpan="5" className="text-center py-12 text-slate-500">
                       <FileText className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                       No posts found inside this directory.
                    </td>
                 </tr>
              ) : (
                filteredPosts.map((post) => (
                  <tr key={post._id} className="hover:bg-slate-50/60 transition-colors group">
                    <td className="px-6 py-4">
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                           {post.subject && (
                             <span className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider bg-violet-100 text-violet-700 rounded-lg">
                               {post.subject}
                             </span>
                           )}
                           <p className="text-sm font-semibold text-slate-900 leading-tight group-hover:text-primary-600 transition-colors">{post.title}</p>
                        </div>
                        <p className="text-xs text-slate-500 leading-relaxed truncate max-w-sm mb-2" title={post.description}>
                          {post.description}
                        </p>
                        {(post.eventDate || post.eventTime || post.deadline || post.location) && (
                           <div className="flex gap-4 mt-3 flex-wrap">
                              {post.eventDate && (
                                <div className="flex items-center gap-1.5">
                                  <span className="flex items-center text-[11px] font-semibold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-md">
                                    <Calendar className="w-3 h-3 mr-1"/> Start: {formatDate(post.eventDate)}
                                  </span>
                                  <a 
                                    href={generateGoogleCalendarUrl(post)} 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    onClick={() => handleSaveReminder(post._id)}
                                    className="flex items-center justify-center text-[12px] text-violet-700 bg-violet-100 hover:bg-violet-200 transition-colors w-6 h-6 rounded-md shadow-sm border border-violet-200"
                                    title="Set Reminder within Google Calendar"
                                  >
                                    🔔
                                  </a>
                                </div>
                              )}
                              {(post.eventTime || post.deadline) && (
                                <div className="flex items-center gap-1.5">
                                  <span className="flex items-center text-[11px] font-semibold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-md border border-slate-200">
                                    End: {formatDate(post.eventTime || post.deadline)}
                                  </span>
                                  <a 
                                    href={generateGoogleCalendarUrl(post)} 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    onClick={() => handleSaveReminder(post._id)}
                                    className="flex items-center justify-center text-[12px] text-rose-700 bg-rose-100 hover:bg-rose-200 transition-colors w-6 h-6 rounded-md shadow-sm border border-rose-200"
                                    title="Set Deadline Reminder within Google Calendar"
                                  >
                                    🔔
                                  </a>
                                </div>
                              )}
                              {post.location && <span className="flex items-center text-[11px] font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md shrink-0 border border-emerald-100">📍 {post.location}</span>}
                           </div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="text-sm font-medium text-slate-800">{post.createdBy?.name || 'Unknown User'}</span>
                        <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wide mt-0.5">{post.createdBy?.role || 'Removed'}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm font-medium text-slate-600 bg-slate-100 px-3 py-1 rounded-lg border border-slate-200">
                        {formatDate(post.createdAt)}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                       <div className="flex justify-center gap-2">
                          {post.file ? (
                             user?.role === 'Student' ? (
                               <a href={post.file} download className="p-2 bg-emerald-50 text-emerald-600 hover:bg-emerald-100 rounded-lg transition-colors border border-emerald-100" title="Download Document" onClick={(e) => e.stopPropagation()}>
                                 <Download className="w-4 h-4"/>
                               </a>
                             ) : (
                               <a 
                                 href={post.file}
                                 target="_blank"
                                 rel="noreferrer"
                                 className="p-2 bg-primary-50 text-primary-600 hover:bg-primary-100 rounded-lg transition-colors border border-primary-100" 
                                 title="Preview Document Built-in"
                                 onClick={(e) => e.stopPropagation()}
                               >
                                 <Eye className="w-4 h-4"/>
                               </a>
                             )
                          ) : (
                             <span className="p-2 text-slate-300 opacity-50 block cursor-not-allowed" title="No Attachment"><Download className="w-4 h-4"/></span>
                          )}
                          
                          {post.link ? (
                             <a href={post.link} target="_blank" rel="noreferrer" className="p-2 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors border border-blue-100" title="Open External Link">
                               <LinkIcon className="w-4 h-4"/>
                             </a>
                          ) : (
                             <span className="p-2 text-slate-300 opacity-50 block cursor-not-allowed"><LinkIcon className="w-4 h-4"/></span>
                          )}
                       </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      {user?.role !== 'Student' ? (
                         <div className="flex items-center justify-end gap-2 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                           <Link to={`/${categoryDetails?.type || 'common'}/categories/${categoryId}/edit/${post._id}`} className="p-2 bg-slate-50 hover:bg-slate-100 text-slate-500 rounded-lg transition-colors border border-slate-100 group/btn tooltip-trigger">
                             <Edit2 className="w-4 h-4 group-hover/btn:scale-110 transition-transform" />
                           </Link>
                           <button type="button" onClick={() => setDeleteTarget(post)} className="p-2 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg transition-colors border border-red-100 group/btn tooltip-trigger">
                             <Trash2 className="w-4 h-4 group-hover/btn:scale-110 transition-transform" />
                           </button>
                         </div>
                      ) : (
                         <span className="text-xs italic text-slate-400">View Only</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Post"
        description={`Are you sure you want to permanently delete "${deleteTarget?.title}"?`}
        confirmLabel="Delete Post"
        loading={deleting}
        onConfirm={confirmDeletePost}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};

export default CategoryContent;
