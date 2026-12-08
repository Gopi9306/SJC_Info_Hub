import React, { useState, useEffect } from 'react';
import { Search, Plus, Filter, Edit2, Trash2, Shield, User, GraduationCap } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import ConfirmModal from '../../components/ui/ConfirmModal';
import { useToast } from '../../context/ToastContext';

const UsersPage = () => {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const toast = useToast();

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await api.get('/users');
      setUsers(response.data);
    } catch (err) {
      console.error('Failed to fetch users', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const confirmDeleteUser = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/users/${deleteTarget._id}`);
      setUsers((prev) => prev.filter((u) => u._id !== deleteTarget._id));
      toast.success(`Removed ${deleteTarget.name}`);
      setDeleteTarget(null);
    } catch (error) {
      console.error('Failed to delete user', error);
      toast.error(error.response?.data?.message || 'Failed to delete user');
    } finally {
      setDeleting(false);
    }
  };

  const getRoleBadge = (role) => {
    switch (role) {
      case 'Admin': return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-700 flex items-center gap-1 w-fit"><Shield className="w-3 h-3"/> Admin</span>;
      case 'COIM': return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-purple-100 text-purple-700 w-fit">COIM</span>;
      case 'DIM': return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-700 w-fit">DIM</span>;
      case 'CLIM': return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-amber-100 text-amber-700 w-fit">CLIM</span>;
      case 'Student': return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-emerald-100 text-emerald-700 flex items-center gap-1 w-fit"><GraduationCap className="w-3 h-3"/> Student</span>;
      default: return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-gray-100 text-gray-700 w-fit">{role}</span>;
    }
  };

  const filteredUsers = users.filter(user => {
    const matchesSearch = user.name.toLowerCase().includes(search.toLowerCase()) || 
                          (user.email && user.email.toLowerCase().includes(search.toLowerCase())) ||
                          (user.registerNumber && user.registerNumber.toLowerCase().includes(search.toLowerCase()));
    const matchesRole = roleFilter === 'All' || user.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Users Management</h1>
          <p className="text-slate-500 text-sm mt-1">Manage staff, teachers, and students across the institution.</p>
        </div>
        <Link 
          to="/admin/users/create" 
          className="bg-primary-600 hover:bg-primary-700 text-white px-4 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2 transition-colors shadow-sm"
        >
          <Plus className="w-4 h-4" /> Add New User
        </Link>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-5 border-b border-slate-200 flex flex-col md:flex-row gap-4 justify-between items-center bg-slate-50/50">
          <div className="relative w-full md:w-96">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search users by name, email or reg no..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all"
            />
          </div>
          <div className="flex gap-2 w-full md:w-auto">
            <div className="relative w-full md:w-48">
              <Filter className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <select 
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="w-full pl-9 pr-4 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none appearance-none bg-white cursor-pointer"
              >
                <option value="All">All Roles</option>
                <option value="Admin">Admins</option>
                <option value="COIM">COIM</option>
                <option value="DIM">DIM</option>
                <option value="CLIM">CLIM</option>
                <option value="Student">Students</option>
              </select>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto min-h-[400px]">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                <th className="px-6 py-4">User Details</th>
                <th className="px-6 py-4">Role context</th>
                <th className="px-6 py-4">Identifiers</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                 <tr>
                    <td colSpan="4" className="text-center py-12 text-slate-500">
                       <div className="w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                       Loading users...
                    </td>
                 </tr>
              ) : filteredUsers.length === 0 ? (
                 <tr>
                    <td colSpan="4" className="text-center py-12 text-slate-500">
                       <User className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                       No users found matching your criteria.
                    </td>
                 </tr>
              ) : (
                filteredUsers.map((user) => (
                  <tr key={user._id} className="hover:bg-slate-50/60 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center font-bold text-slate-600 border border-slate-200">
                          {user.name.charAt(0)}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-slate-900 group-hover:text-primary-600 transition-colors">{user.name}</p>
                          <p className="text-xs text-slate-500 mt-0.5">{user.email || 'No email'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col gap-1.5">
                        {getRoleBadge(user.role)}
                        {user.department?.name && <p className="text-xs text-slate-500 truncate max-w-[150px]">{user.department.name}</p>}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm">
                        {user.role === 'Student' ? (
                          <span className="font-mono text-slate-600 bg-slate-100 px-2.5 py-1 rounded text-xs">{user.registerNumber}</span>
                        ) : (
                          <span className="text-slate-400 text-xs italic">Staff Credentials</span>
                        )}
                        {user.classroom?.name && <p className="text-xs font-semibold text-slate-700 mt-1">{user.classroom.name}</p>}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                        <Link to={`/admin/users/edit/${user._id}`} className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg transition-colors" aria-label={`Edit ${user.name}`}>
                          <Edit2 className="w-4 h-4" />
                        </Link>
                        <button type="button" onClick={() => setDeleteTarget(user)} className="p-2 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg transition-colors" aria-label={`Delete ${user.name}`}>
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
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
        title="Delete User Account"
        description={`Are you sure you want to permanently remove "${deleteTarget?.name}" from the system? This action cannot be undone.`}
        confirmLabel="Delete User"
        loading={deleting}
        onConfirm={confirmDeleteUser}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};

export default UsersPage;
