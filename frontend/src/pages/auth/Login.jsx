import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, User as UserIcon, Calendar, ArrowRight, ShieldCheck } from 'lucide-react';

const Login = () => {
  const [role, setRole] = useState('Staff');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [registerNumber, setRegisterNumber] = useState('');
  const [dob, setDob] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { loginStaff, loginStudent } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    
    try {
      if (role === 'Staff') {
        await loginStaff(username, password);
      } else {
        await loginStudent(registerNumber, dob);
      }
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to login');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative h-screen flex flex-col justify-center py-2 sm:px-6 lg:px-8 selection:bg-primary-500 selection:text-white overflow-hidden">
      {/* Fixed Background Layer */}
      <div className="fixed inset-0 bg-slate-50 bg-[url('https://images.unsplash.com/photo-1541339907198-e08756dedf3f?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80')] bg-cover bg-center bg-no-repeat"></div>
      
      {/* Fixed Blur Overlay Layer */}
      <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm"></div>
      
      {/* Scrollable Foreground Content */}
      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10 w-full px-4 sm:px-0">
        <div className="flex justify-center flex-col items-center">
          <div className="w-16 h-16 sm:w-20 sm:h-20 bg-white/95 rounded-2xl flex items-center justify-center shadow-2xl mb-2 sm:mb-4 p-2 backdrop-blur-md border border-white/30 transform transition-transform hover:scale-105">
            <img src="/sjc-logo.png" alt="SJC Logo" className="w-full h-full object-contain" />
          </div>
          <h2 className="text-center text-2xl sm:text-3xl font-bold tracking-tight text-white mb-1">
            SJC Student Info Hub
          </h2>
          <p className="text-center text-xs sm:text-sm text-slate-300 italic max-w-sm mx-auto px-4">
            "Empowering the bond between dedicated mentors and inspired learners through seamless knowledge sharing."
          </p>
        </div>

        <div className="mt-4 sm:mt-6 bg-white/95 backdrop-blur shadow-2xl rounded-2xl p-6 sm:p-8 border border-white/20">
          
          {/* Tab Selector */}
          <div className="flex p-1 bg-slate-100 rounded-xl mb-4 sm:mb-6">
            <button
              onClick={() => { setRole('Staff'); setError(''); }}
              className={`flex-1 flex justify-center py-2.5 text-sm font-medium rounded-lg transition-all ${
                role === 'Staff' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200/50'
              }`}
            >
              Staff Portal
            </button>
            <button
              onClick={() => { setRole('Student'); setError(''); }}
              className={`flex-1 flex justify-center py-2.5 text-sm font-medium rounded-lg transition-all ${
                role === 'Student' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200/50'
              }`}
            >
              Student Portal
            </button>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            {error && (
              <div className="p-3 text-sm text-red-600 bg-red-50 rounded-lg border border-red-100 text-center font-medium animate-pulse">
                {error}
              </div>
            )}

            {role === 'Staff' ? (
              <>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Staff Username</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <UserIcon className="h-5 w-5 text-slate-400" />
                    </div>
                    <input
                      type="text"
                      required
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className="block w-full pl-10 px-4 py-3 border border-slate-200 rounded-xl bg-slate-50 focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all outline-none"
                      placeholder="Username"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Lock className="h-5 w-5 text-slate-400" />
                    </div>
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="block w-full pl-10 px-4 py-3 border border-slate-200 rounded-xl bg-slate-50 focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all outline-none"
                      placeholder="••••••••"
                    />
                  </div>
                </div>
              </>
            ) : (
              <>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Register Number</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <UserIcon className="h-5 w-5 text-slate-400" />
                    </div>
                    <input
                      type="text"
                      required
                      value={registerNumber}
                      onChange={(e) => setRegisterNumber(e.target.value)}
                      className="block w-full pl-10 px-4 py-3 border border-slate-200 rounded-xl bg-slate-50 focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all outline-none"
                      placeholder="RegisterNumber"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Date of Birth</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Calendar className="h-5 w-5 text-slate-400" />
                    </div>
                    <input
                      type="date"
                      required
                      value={dob}
                      onChange={(e) => setDob(e.target.value)}
                      className="block w-full pl-10 px-4 py-3 border border-slate-200 rounded-xl bg-slate-50 focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all outline-none text-slate-600"
                    />
                  </div>
                </div>
              </>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full flex justify-center items-center py-3.5 px-4 border border-transparent rounded-xl shadow-sm text-sm font-bold text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition-all disabled:opacity-70 mt-6"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <>
                  Sign In <ArrowRight className="ml-2 w-4 h-4" />
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;
