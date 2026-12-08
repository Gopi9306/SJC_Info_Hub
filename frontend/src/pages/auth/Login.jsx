import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate, Navigate } from 'react-router-dom';
import {
  Mail,
  Lock,
  User as UserIcon,
  Calendar,
  ArrowRight,
  Eye,
  EyeOff,
  ShieldCheck,
  GraduationCap,
  AlertCircle,
} from 'lucide-react';
import { PWABanners, InstallAppButton } from '../../components/pwa/PWABanners';
import { useToast } from '../../context/ToastContext';

const InfoHubMark = () => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className="w-12 h-12 mx-auto"
    aria-hidden="true"
  >
    {/* Bottom Tangerine Chevron */}
    <path
      d="M12 40.5L32 51.5L52 40.5"
      stroke="#F97316"
      strokeWidth="4.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Middle Amber-Tangerine Chevron */}
    <path
      d="M12 31.5L32 42.5L52 31.5"
      stroke="#FB923C"
      strokeWidth="4.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Top Azure Diamond */}
    <path
      d="M32 10L52 21L32 32L12 21L32 10Z"
      fill="#EFF8FF"
      stroke="#0B4A8B"
      strokeWidth="4.2"
      strokeLinejoin="round"
    />
  </svg>
);

const Login = () => {
  const [role, setRole] = useState('Staff');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [registerNumber, setRegisterNumber] = useState('');
  const [dob, setDob] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { user, loginStaff, loginStudent } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (role === 'Staff') {
        await loginStaff(username.trim(), password);
      } else {
        await loginStudent(registerNumber.trim(), dob);
      }
      toast.success('Signed in successfully');
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to sign in. Please verify your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F1F4F8] text-slate-900">
      <PWABanners />

      {/* Subtle Top Utility Strip */}
      <div className="flex items-center justify-between px-5 sm:px-10 pt-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-white p-1 flex items-center justify-center shadow-2xs border border-slate-200/80">
            <img src="/sjc-logo.png" alt="SJC Logo" className="w-full h-full object-contain" />
          </div>
          <span className="text-sm font-bold tracking-tight text-[#0B4A8B]">
            SJC <span className="text-[#F97316]">Info Hub</span>
          </span>
        </div>
        <InstallAppButton compact />
      </div>

      {/* Main Split-Screen Container */}
      <div className="flex-1 flex items-center justify-center px-4 sm:px-8 lg:px-12 py-6">
        <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 items-center gap-8 lg:gap-10">
          {/* Left Side: Illustrated Student Group */}
          <div className="hidden lg:flex lg:col-span-7 flex-col items-center justify-center">
            <div className="relative w-full max-w-2xl">
              <img
                src="/login-students.jpg"
                alt="Students collaborating on Info Hub"
                className="w-full h-auto object-contain select-none mix-blend-multiply rounded-3xl"
              />
            </div>
          </div>

          {/* Right Side: Clean White Login Card */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="w-full max-w-[430px] bg-white rounded-[28px] shadow-[0_20px_50px_rgba(11,74,139,0.10)] border border-[#DCE6F2] p-7 sm:p-9">
              {/* Compact Mobile Illustration Header */}
              <div className="lg:hidden mb-4 overflow-hidden rounded-2xl bg-[#F1F4F8] border border-slate-200/60">
                <img
                  src="/login-students.jpg"
                  alt="Students collaborating on Info Hub"
                  className="w-full h-36 object-cover object-top mix-blend-multiply"
                />
              </div>

              {/* Stacked Brand Mark & Heading */}
              <div className="text-center mb-6">
                <InfoHubMark />
                <h1 className="mt-3 text-2xl sm:text-[28px] font-extrabold tracking-tight leading-tight">
                  <span className="text-[#0B3B75]">Login to </span>
                  <span className="text-[#F97316]">Info Hub</span>
                </h1>
                <p className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed max-w-[260px] mx-auto">
                  Access information, updates and services in one place
                </p>
              </div>

              {/* Portal Role Switcher (Staff / Student) */}
              <div className="grid grid-cols-2 p-1 bg-[#F1F5F9] rounded-full mb-5 border border-slate-200/80">
                <button
                  type="button"
                  onClick={() => {
                    setRole('Staff');
                    setError('');
                  }}
                  className={`flex items-center justify-center gap-1.5 py-2 text-xs sm:text-sm font-semibold rounded-full transition-all cursor-pointer ${
                    role === 'Staff'
                      ? 'bg-[#0B4A8B] text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Staff Portal
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRole('Student');
                    setError('');
                  }}
                  className={`flex items-center justify-center gap-1.5 py-2 text-xs sm:text-sm font-semibold rounded-full transition-all cursor-pointer ${
                    role === 'Student'
                      ? 'bg-[#F97316] text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <GraduationCap className="w-3.5 h-3.5" />
                  Student Portal
                </button>
              </div>

              <form onSubmit={handleLogin} className="space-y-3.5">
                {error && (
                  <div
                    role="alert"
                    className="p-3 text-xs sm:text-sm text-rose-700 bg-rose-50 rounded-xl border border-rose-200 flex items-center gap-2 font-medium animate-fade-in"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                    <span>{error}</span>
                  </div>
                )}

                {role === 'Staff' ? (
                  <>
                    <div className="relative">
                      <Mail className="h-4 w-4 text-slate-500 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        required
                        autoComplete="username"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        aria-label="Email or Username"
                        className="block w-full pl-11 pr-4 py-3 text-sm border border-[#D4DDE8] rounded-xl bg-white focus:border-[#0070E0] focus:ring-2 focus:ring-primary-500/20 transition-all outline-none text-slate-900 placeholder:text-slate-400"
                        placeholder="Email / Username"
                      />
                    </div>

                    <div className="relative">
                      <Lock className="h-4 w-4 text-slate-500 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        autoComplete="current-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        aria-label="Password"
                        className="block w-full pl-11 pr-11 py-3 text-sm border border-[#D4DDE8] rounded-xl bg-white focus:border-[#0070E0] focus:ring-2 focus:ring-primary-500/20 transition-all outline-none text-slate-900 placeholder:text-slate-400"
                        placeholder="Password"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 text-slate-500 hover:text-[#0B4A8B] rounded-md transition-colors cursor-pointer"
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="relative">
                      <UserIcon className="h-4 w-4 text-slate-500 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        required
                        value={registerNumber}
                        onChange={(e) => setRegisterNumber(e.target.value)}
                        aria-label="Register Number"
                        className="block w-full pl-11 pr-4 py-3 text-sm border border-[#D4DDE8] rounded-xl bg-white focus:border-[#F97316] focus:ring-2 focus:ring-accent-500/20 transition-all outline-none text-slate-900 placeholder:text-slate-400"
                        placeholder="Register Number (e.g. 23UCS173)"
                      />
                    </div>

                    <div className="relative">
                      <Calendar className="h-4 w-4 text-slate-500 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="date"
                        required
                        value={dob}
                        onChange={(e) => setDob(e.target.value)}
                        aria-label="Date of Birth"
                        className="block w-full pl-11 pr-4 py-3 text-sm border border-[#D4DDE8] rounded-xl bg-white focus:border-[#F97316] focus:ring-2 focus:ring-accent-500/20 transition-all outline-none text-slate-700"
                      />
                    </div>
                  </>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="relative w-full flex justify-center items-center py-3.5 px-5 rounded-full shadow-md shadow-[#0B4A8B]/20 text-sm font-bold text-white bg-gradient-to-r from-[#073B74] via-[#0B529E] to-[#0070E0] hover:from-[#062F5E] hover:to-[#005BB5] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#0070E0] transition-all disabled:opacity-70 mt-4 cursor-pointer"
                >
                  {loading ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <span>Login</span>
                      <ArrowRight className="w-4 h-4 absolute right-5" />
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
