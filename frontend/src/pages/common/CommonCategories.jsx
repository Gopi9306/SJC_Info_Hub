import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Layers, Bookmark, CalendarDays, ArrowRight, ShieldAlert, BookOpen, Plus, Search, Filter, Edit2, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import ConfirmModal from '../../components/ui/ConfirmModal';
import { useToast } from '../../context/ToastContext';

const CommonCategories = () => {
  const { user } = useAuth();
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const toast = useToast();

  // Map theoretical category names to modern lucide icons
  const getCategoryIcon = (name) => {
    switch (name.toLowerCase()) {
      case 'exams': return <BookOpen className="w-8 h-8 text-rose-500" />;
      case 'scholarships': return <Bookmark className="w-8 h-8 text-amber-500" />;
      case 'events': return <CalendarDays className="w-8 h-8 text-violet-500" />;
      case 'announcements': return <Layers className="w-8 h-8 text-emerald-500" />;
      case 'circulars': return <ShieldAlert className="w-8 h-8 text-cyan-500" />;
      default: return <Layers className="w-8 h-8 text-indigo-500" />;
    }
  };

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/categories');
      setCategories(data.filter(c => c.type === 'common'));
    } catch (err) {
      console.error('Failed to fetch categories:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const confirmDeleteCategory = async () => {
     if (!deleteTarget) return;
     setDeleting(true);
     try {
        await api.delete(`/categories/${deleteTarget._id}`);
        setCategories(prev => prev.filter(c => c._id !== deleteTarget._id));
        toast.success(`Deleted "${deleteTarget.name}"`);
        setDeleteTarget(null);
     } catch (error) {
        console.error("Failed to delete category:", error);
        toast.error("Error: Only Admins/COIM can delete, or category was not found.");
     } finally {
        setDeleting(false);
     }
  };

  const filtered = categories.filter(c => c.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Common Categories</h1>
          <p className="text-slate-500 text-sm mt-1">Manage centralized streams of information accessible to the entire college.</p>
        </div>
        
        {(user?.role === 'Admin' || user?.role === 'COIM') && (
          <Link to="/common/categories/new" className="bg-primary-600 hover:bg-primary-700 text-white px-4 py-2.5 rounded-xl text-sm font-semibold flex items-center shadow-sm gap-2 transition-colors">
            <Plus className="w-4 h-4" /> Add Category
          </Link>
        )}
      </div>

      <div className="flex flex-col sm:flex-row gap-4 mb-8">
        <div className="relative w-full sm:w-96">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input 
            type="text" 
            placeholder="Search categories by name..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 shadow-sm focus:border-transparent outline-none transition-all"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {loading ? (
           <div className="col-span-full py-20 flex justify-center">
             <div className="w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
           </div>
        ) : filtered.length === 0 ? (
           <div className="col-span-full py-20 text-center text-slate-500">
              No categories found matching your search.
           </div>
        ) : (
          filtered.map(category => (
            <div key={category._id} className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm hover:shadow-lg hover:border-slate-200 transition-all duration-300 group flex flex-col justify-between h-full">
              <div>
                <div className="w-14 h-14 bg-slate-50 flex items-center justify-center rounded-xl mb-4 group-hover:scale-110 transition-transform duration-300">
                  {getCategoryIcon(category.name)}
                </div>
                <h3 className="text-xl font-bold text-slate-800 mb-2 tracking-tight group-hover:text-primary-600 transition-colors">
                  {category.name}
                </h3>
                <p className="text-sm font-medium text-slate-500 leading-relaxed mb-6 line-clamp-3">
                  {category.description}
                </p>
              </div>

              <div className="flex items-center justify-between mt-auto pt-4 border-t border-slate-50">
                <span className="text-xs font-semibold px-2.5 py-1 bg-slate-100 text-slate-600 rounded-md">
                   {category.postCount || 0} Posts
                </span>
                
                <div className="flex items-center gap-2">
                  {(user?.role === 'Admin' || user?.role === 'COIM') && (
                     <>
                        <Link to={`/common/categories/edit/${category._id}`} className="p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 rounded-lg transition-colors">
                           <Edit2 className="w-4 h-4" />
                        </Link>
                        <button type="button" onClick={() => setDeleteTarget(category)} className="p-2 text-slate-400 hover:bg-red-50 hover:text-red-600 rounded-lg transition-colors mr-1" aria-label={`Delete ${category.name}`}>
                           <Trash2 className="w-4 h-4" />
                        </button>
                     </>
                  )}
                  
                  <Link to={`/common/categories/${category._id}`} className="p-2 bg-primary-50 text-primary-600 hover:bg-primary-600 hover:text-white rounded-lg transition-colors shadow-sm">
                     <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Category"
        description={`Are you sure you want to permanently delete "${deleteTarget?.name}" and its streams?`}
        confirmLabel="Delete Category"
        loading={deleting}
        onConfirm={confirmDeleteCategory}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};

export default CommonCategories;
