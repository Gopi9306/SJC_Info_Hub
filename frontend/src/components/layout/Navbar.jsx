import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { LogOut, Bell, User as UserIcon } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="bg-white border-b border-gray-200 h-16 flex items-center justify-between px-6 lg:px-8 z-10 sticky top-0">
      <div className="flex items-center">
        <h2 className="text-xl font-bold text-slate-800 hidden md:block">
          {user?.role === 'Admin' && 'Admin Portal'}
          {user?.role === 'COIM' && 'Common Information Portal'}
          {user?.role === 'DIM' && 'Department Portal'}
          {user?.role === 'CLIM' && 'Classroom Portal'}
          {user?.role === 'Student' && 'Student Portal'}
        </h2>
      </div>

      <div className="flex items-center space-x-4">
        <button className="p-2 text-gray-500 hover:text-primary-600 bg-gray-50 hover:bg-primary-50 rounded-full transition-all duration-300 relative group">
          <Bell className="w-5 h-5 group-hover:scale-110 transition-transform" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
        </button>
        
        <div className="flex items-center space-x-3 border-l pl-4 border-gray-100">
          <div className="w-10 h-10 bg-primary-50 text-primary-600 border border-primary-100 rounded-full flex items-center justify-center font-bold shadow-sm">
            {user?.name?.charAt(0).toUpperCase() || <UserIcon className="w-5 h-5" />}
          </div>
          <div className="hidden md:block text-sm mr-2">
            <p className="font-bold text-slate-800 leading-tight">{user?.name}</p>
            <p className="text-xs font-medium text-slate-500">{user?.role}</p>
          </div>
          <button 
            onClick={handleLogout}
            className="p-2 text-slate-400 hover:bg-red-50 hover:text-red-600 rounded-lg transition-all duration-300 flex items-center group"
            title="Logout"
          >
            <LogOut className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
          </button>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
