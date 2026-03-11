import React, { useState, useEffect } from 'react';
import { 
  ArrowLeft, Save, User as UserIcon, Lock, Mail, Building, MapPin, 
  Hash, Calendar, Phone, Activity, RefreshCw 
} from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../../services/api';

const CreateUserPage = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditing = Boolean(id);
  const [role, setRole] = useState('Student');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  // State binding
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [gender, setGender] = useState('');
  
  // Student Specific
  const [registerNumber, setRegisterNumber] = useState('');
  const [dob, setDob] = useState('');
  const [shift, setShift] = useState('');
  const [admissionYear, setAdmissionYear] = useState('');
  const [address, setAddress] = useState('');
  
  // Structural
  const [department, setDepartment] = useState('');
  const [classroom, setClassroom] = useState('');
  const [departmentsList, setDepartmentsList] = useState([]);
  const [classroomsList, setClassroomsList] = useState([]);

  useEffect(() => {
    const fetchStructuralData = async () => {
      try {
        const [deptRes, classRes] = await Promise.all([
          api.get('/departments'),
          api.get('/classrooms')
        ]);
        setDepartmentsList(deptRes.data);
        setClassroomsList(classRes.data);
      } catch (err) {
        console.error('Failed to fetch departments/classrooms:', err);
      }
    };
    const fetchUserData = async () => {
       if (!isEditing) return;
       try {
          const res = await api.get(`/users/${id}`);
          const user = res.data;
          setRole(user.role);
          setName(user.name);
          setUsername(user.username || '');
          setEmail(user.email || '');
          setPhone(user.phone || '');
          setGender(user.gender || '');
          setRegisterNumber(user.registerNumber || '');
          if (user.dob) setDob(new Date(user.dob).toISOString().split('T')[0]);
          setShift(user.shift || '');
          setAdmissionYear(user.admissionYear || '');
          setAddress(user.address || '');
          setDepartment(user.department || '');
          setClassroom(user.classroom || '');
       } catch (err) {
          setError('Failed to fetch user configuration details');
       }
    };
    fetchStructuralData().then(fetchUserData);
  }, [id, isEditing]);

  const resetForm = () => {
    setName('');
    setUsername('');
    setEmail('');
    setPhone('');
    setPassword('');
    setGender('');
    setRegisterNumber('');
    setDob('');
    setShift('');
    setAdmissionYear('');
    setAddress('');
    setDepartment('');
    setClassroom('');
    setError('');
    setSuccess('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');
    
    try {
      // POST mapping to the new /api/users endpoint
      const payload = {
        name,
        role,
        email: email || undefined,
        phone: phone || undefined,
        gender: gender || undefined,
        ...(role === 'Student' ? {
          registerNumber,
          dob,
          shift: shift || undefined,
          admissionYear: admissionYear ? Number(admissionYear) : undefined,
          address: address || undefined,
          department: department || undefined,
          classroom: classroom || undefined,
        } : {
          username,
          password,
          department: (role === 'DIM' || role === 'CLIM') ? department : undefined,
        })
      };

      if (isEditing) {
        await api.put(`/users/${id}`, payload);
        setSuccess(`${role} account successfully updated!`);
      } else {
        await api.post('/users', payload);
        setSuccess(`${role} account successfully provisioned!`);
      }
      setTimeout(() => {
         navigate('/admin/users');
      }, 1500);
      
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create user');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl space-y-6 pb-12">
      <div className="flex items-center gap-4">
        <Link to="/admin/users" className="p-2 hover:bg-slate-200 bg-slate-100 text-slate-600 rounded-full transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{isEditing ? 'Update User Configuration' : 'Create New User'}</h1>
          <p className="text-slate-500 text-sm mt-1">{isEditing ? 'Modify granular access accounts across the organization.' : 'Provision granular access control accounts across the organizational structure.'}</p>
        </div>
      </div>

      {error && (
         <div className="bg-red-50 text-red-700 p-4 rounded-xl border border-red-100 font-medium flex items-center shadow-sm">
            {error}
         </div>
      )}
      
      {success && (
         <div className="bg-emerald-50 text-emerald-700 p-4 rounded-xl border border-emerald-100 font-medium flex items-center shadow-sm">
            {success}
         </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white border border-slate-200 shadow-sm rounded-2xl overflow-hidden">
        
        {/* Section 1: Role Selection */}
        <div className="p-6 md:p-8 space-y-8 bg-slate-50 border-b border-slate-100">
          <div>
            <label className="block text-sm font-bold text-slate-800 mb-4 tracking-tight uppercase">1. System Role Definition</label>
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
              {['Student', 'CLIM', 'DIM', 'COIM', 'Admin'].map(r => (
                <button
                  key={r}
                  type="button"
                  onClick={() => {
                    setRole(r);
                    setError('');
                  }}
                  className={`py-4 px-4 border rounded-xl text-sm font-bold transition-all flex flex-col items-center justify-center gap-2.5 ${
                    role === r 
                      ? 'bg-white border-primary-500 text-primary-600 shadow-sm shadow-primary-500/20' 
                      : 'border-slate-200 text-slate-500 bg-white/50 hover:bg-white hover:border-slate-300 hover:shadow-sm'
                  }`}
                >
                   {r === 'Student' && <UserIcon className="w-6 h-6" />}
                   {r === 'Admin' && <Lock className="w-6 h-6" />}
                   {r !== 'Student' && r !== 'Admin' && <Building className="w-6 h-6" />}
                   {r}
                </button>
              ))}
            </div>
            <p className="text-xs font-medium text-slate-500 mt-4 leading-relaxed">
              * Selecting different roles will dynamically mutate the required security configurations required below to successfully provision the account.
            </p>
          </div>
        </div>

        <div className="p-6 md:p-8 space-y-10">
          
          {/* Section 2: Basic Information */}
          <div>
             <h3 className="text-sm font-bold text-slate-800 mb-5 tracking-tight uppercase flex items-center gap-2">
                2. Basic Information
             </h3>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5">
                    <UserIcon className="w-4 h-4 text-slate-400"/> Full Legal Name <span className="text-red-500">*</span>
                  </label>
                  <input 
                    type="text" 
                    required
                    value={name}
                    onChange={e => setName(e.target.value)}
                    placeholder="Ex. Samantha Carter"
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all shadow-sm"
                  />
                </div>
                
                {role === 'Student' && (
                  <>
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5">
                        <Hash className="w-4 h-4 text-slate-400"/> Register Number <span className="text-red-500">*</span>
                      </label>
                      <input 
                        type="text" 
                        required
                        value={registerNumber}
                        onChange={e => setRegisterNumber(e.target.value)}
                        placeholder="REG2024CS01"
                        className="w-full uppercase px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all font-mono shadow-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5">
                        <Calendar className="w-4 h-4 text-slate-400"/> Date of Birth <span className="text-red-500">*</span>
                      </label>
                      <input 
                        type="date" 
                        required
                        value={dob}
                        onChange={e => setDob(e.target.value)}
                        className="w-full px-4 py-3 text-slate-600 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all shadow-sm"
                      />
                    </div>
                  </>
                )}

                <div>
                   <label className="block text-sm font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5">Gender Identification</label>
                   <select 
                     value={gender}
                     onChange={e => setGender(e.target.value)}
                     className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all shadow-sm cursor-pointer"
                   >
                     <option value="">Select Gender</option>
                     <option value="Male">Male</option>
                     <option value="Female">Female</option>
                     <option value="Other">Other</option>
                   </select>
                </div>
             </div>
          </div>

          <hr className="border-slate-100" />

          {/* Section 3: Contact Information */}
          <div>
             <h3 className="text-sm font-bold text-slate-800 mb-5 tracking-tight uppercase flex items-center gap-2">
                3. Contact Information
             </h3>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                   <label className="block text-sm font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5">
                      <Mail className="w-4 h-4 text-slate-400"/> Email Address {role !== 'Student' && <span className="text-slate-400 font-normal italic">(Optional)</span>}
                   </label>
                   <input 
                     type="email" 
                     value={email}
                     onChange={e => setEmail(e.target.value)}
                     placeholder="contact@college.edu"
                     className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all shadow-sm"
                   />
                </div>
                <div>
                   <label className="block text-sm font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5">
                      <Phone className="w-4 h-4 text-slate-400"/> Phone Number
                   </label>
                   <input 
                     type="tel" 
                     value={phone}
                     onChange={e => setPhone(e.target.value)}
                     placeholder="+1 (555) 000-0000"
                     className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all shadow-sm"
                   />
                </div>
                {role === 'Student' && (
                  <div className="md:col-span-2">
                     <label className="block text-sm font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5">
                        <MapPin className="w-4 h-4 text-slate-400"/> Home Address
                     </label>
                     <textarea 
                       rows={2}
                       value={address}
                       onChange={e => setAddress(e.target.value)}
                       placeholder="Residential block..."
                       className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all shadow-sm resize-y"
                     />
                  </div>
                )}
             </div>
          </div>

          {/* Section 4: Structural Placement */}
          {(role === 'Student' || role === 'DIM' || role === 'CLIM') && (
            <>
              <hr className="border-slate-100" />
              <div>
                 <h3 className="text-sm font-bold text-slate-800 mb-5 tracking-tight uppercase flex items-center gap-2">
                    4. Structural Placement
                 </h3>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5">
                         <Building className="w-4 h-4 text-slate-400"/> Attach to Department {(role === 'DIM' || role === 'CLIM' || role === 'Student') && <span className="text-red-500">*</span>}
                      </label>
                      <select 
                        required={role === 'DIM' || role === 'CLIM' || role === 'Student'}
                        value={department}
                        onChange={e => { 
                          setDepartment(e.target.value);
                          setClassroom(''); // Reset dependent state
                        }}
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-primary-500 outline-none hover:bg-white transition-colors cursor-pointer shadow-sm"
                      >
                        <option value="">Select a Department API reference...</option>
                        {departmentsList.map(dept => (
                           <option key={dept._id} value={dept._id}>{dept.name}</option>
                        ))}
                      </select>
                    </div>

                    {role === 'Student' && (
                      <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5">
                           Attach to Classroom <span className="text-red-500">*</span>
                        </label>
                        <select 
                          required
                          value={classroom}
                          onChange={e => setClassroom(e.target.value)}
                          className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-primary-500 outline-none hover:bg-white transition-colors cursor-pointer shadow-sm"
                        >
                          <option value="">Assigned Classroom API reference...</option>
                          {classroomsList
                             .filter(cls => (cls.department?._id || cls.department) === department)
                             .map(cls => (
                             <option key={cls._id} value={cls._id}>{cls.name}</option>
                          ))}
                        </select>
                      </div>
                    )}
                    
                    {role === 'Student' && (
                       <>
                         <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5">Academic Shift</label>
                            <select 
                              value={shift}
                              onChange={e => setShift(e.target.value)}
                              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-primary-500 outline-none transition-all shadow-sm cursor-pointer"
                            >
                               <option value="">Select Shift</option>
                               <option value="Shift I">Shift I</option>
                               <option value="Shift II">Shift II</option>
                            </select>
                         </div>
                         <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5">Admission Year</label>
                            <input 
                              type="number" 
                              min="2000"
                              max="2030"
                              value={admissionYear}
                              onChange={e => setAdmissionYear(e.target.value)}
                              placeholder="Ex. 2024"
                              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-primary-500 outline-none transition-all shadow-sm"
                            />
                         </div>
                       </>
                    )}
                 </div>
              </div>
            </>
          )}

          {/* Section 5: Authentication Security */}
          {role !== 'Student' && (
            <>
               <hr className="border-slate-100" />
               <div className="bg-slate-900 -mx-6 md:-mx-8 -my-10 p-6 md:p-8 mt-4 rounded-b-2xl border-t border-slate-800">
                  <h3 className="text-sm font-bold text-white mb-5 tracking-tight uppercase flex items-center gap-2">
                     <Lock className="w-4 h-4 text-primary-400"/> {role === 'Student' ? '4. Authentication' : '5. Authentication Security'}
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                     <div>
                       <label className="block text-sm font-medium text-slate-300 mb-1.5 flex items-center gap-1.5">
                          Staff Username / ID <span className="text-red-400">*</span>
                       </label>
                       <input 
                         type="text" 
                         required
                         value={username}
                         onChange={e => setUsername(e.target.value)}
                         placeholder="Ex. Staff101"
                         className="w-full px-4 py-3 bg-slate-800 border border-slate-700 text-white rounded-xl focus:bg-slate-700 focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all shadow-sm"
                       />
                     </div>
                     <div>
                       <label className="block text-sm font-medium text-slate-300 mb-1.5 flex items-center gap-1.5">
                          Secret Password <span className="text-red-400">*</span>
                       </label>
                       <input 
                         type="password" 
                         required
                         value={password}
                         onChange={e => setPassword(e.target.value)}
                         placeholder="••••••••"
                         className="w-full px-4 py-3 bg-slate-800 border border-slate-700 text-white rounded-xl focus:bg-slate-700 focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all shadow-sm"
                       />
                     </div>
                  </div>
               </div>
            </>
          )}

        </div>

        {/* Action Controls */}
        <div className="p-6 border-t border-slate-200 bg-slate-50 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex w-full sm:w-auto gap-3">
             <Link to="/admin/users" className="flex-1 sm:flex-none text-center px-6 py-3 text-sm font-bold text-slate-600 hover:bg-white bg-transparent border border-slate-300 rounded-xl transition-all shadow-sm">
               Return
             </Link>
             <button 
               type="button" 
               onClick={resetForm}
               className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-6 py-3 text-sm font-bold text-slate-700 bg-white border border-slate-200 hover:border-slate-300 rounded-xl transition-all shadow-sm"
             >
               <RefreshCw className="w-4 h-4"/> Reset Form
             </button>
          </div>
          
          <button
            type="submit"
            disabled={loading}
            className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white px-8 py-3 rounded-xl font-semibold shadow-sm transition-colors text-sm disabled:opacity-70 disabled:cursor-not-allowed border border-transparent"
          >
            {loading ? (
              <RefreshCw className="w-5 h-5 animate-spin" />
            ) : (
               <Save className="w-5 h-5" />
            )}
            {isEditing ? 'Update User Configuration' : 'Provision User Account'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateUserPage;
