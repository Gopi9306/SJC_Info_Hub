import React, { useState, useEffect, useRef } from 'react';
import { ArrowLeft, Save, LayoutGrid, Hash, Building2, CheckCircle, RefreshCw, Users, Search, X, Check, Plus, GraduationCap } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../../services/api';

const CreateClassroomCategoryPage = () => {
  const navigate = useNavigate();
  const { categoryId } = useParams();
  const isEditing = Boolean(categoryId);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Form states
  const [name, setName] = useState('');
  const [categoryCode, setCategoryCode] = useState(''); 
  const [description, setDescription] = useState('');
  
  // Section Selection States
  const [departments, setDepartments] = useState([]);
  const [classrooms, setClassrooms] = useState([]);
  const [selectedDepartment, setSelectedDepartment] = useState('');
  const [selectedClassroom, setSelectedClassroom] = useState('');

  // Target Audience States
  const [targetStudents, setTargetStudents] = useState(true);
  const [shift, setShift] = useState('Both');
  const [staffSearch, setStaffSearch] = useState('');
  const [staffList, setStaffList] = useState([]);
  const [allowedStaff, setAllowedStaff] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const searchRef = useRef(null);

  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        // Fetch departments
        const deptRes = await api.get('/departments');
        setDepartments(deptRes.data);

        // Fetch classrooms
        const classRes = await api.get('/classrooms');
        setClassrooms(classRes.data);

        // Fetch users for staff mapping
        const staffRes = await api.get('/users');
        const staffDocs = staffRes.data.filter(u => u.role && u.role !== 'Student');
        setStaffList(staffDocs);

        // If editing, fetch existing category details
        if (isEditing) {
          const catRes = await api.get('/categories');
          const targetCat = catRes.data.find(c => c._id === categoryId);
          if (targetCat) {
             setName(targetCat.name);
             if (targetCat.department) {
                setSelectedDepartment(typeof targetCat.department === 'string' ? targetCat.department : targetCat.department._id);
             }
             if (targetCat.classroom) {
                setSelectedClassroom(typeof targetCat.classroom === 'string' ? targetCat.classroom : targetCat.classroom._id);
             }
             
             // Extract ID if structured correctly out of the description
             const idMatch = targetCat.description?.match(/^\[ID:\s(.*?)]\s(.*)$/);
             if (idMatch) {
                setCategoryCode(idMatch[1] === 'N/A' ? '' : idMatch[1]);
                setDescription(idMatch[2]);
             } else {
                setDescription(targetCat.description || '');
             }

             setTargetStudents(targetCat.targetStudents !== false);
             setShift(targetCat.shift || 'Both');

             if (targetCat.allowedStaff && Array.isArray(targetCat.allowedStaff)) {
                const allowedIds = targetCat.allowedStaff.map(s => typeof s === 'string' ? s : s._id);
                setAllowedStaff(staffDocs.filter(s => allowedIds.includes(s._id)));
             }
          }
        }
      } catch (err) {
        console.error("Failed to fetch initial data", err);
        setError("Failed to load necessary data.");
      }
    };
    fetchInitialData();
  }, [categoryId, isEditing]);

  // Handle outside click for dropdown
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelectStaff = (staff) => {
    if (!allowedStaff.find(s => s._id === staff._id)) {
      setAllowedStaff([...allowedStaff, staff]);
    }
    setStaffSearch('');
    setShowDropdown(false);
  };

  const handleRemoveStaff = (staffId) => {
    setAllowedStaff(allowedStaff.filter(s => s._id !== staffId));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedDepartment || !selectedClassroom) {
      setError('Please select both a department and a classroom.');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const formattedDescription = `[ID: ${categoryCode || 'N/A'}] ${description}`;

      const payload = {
        name,
        description: formattedDescription,
        type: 'classroom',
        department: selectedDepartment,
        classroom: selectedClassroom,
        targetStudents: targetStudents,
        shift: shift,
        allowedStaff: allowedStaff.map(s => s._id)
      };

      if (isEditing) {
         await api.put(`/categories/${categoryId}`, payload);
         setSuccess('Classroom category updated successfully!');
      } else {
         await api.post('/categories', payload);
         setSuccess('Classroom category created successfully!');
      }
      
      setTimeout(() => {
        navigate('/classroom/categories');
      }, 1500);

    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create category. Ensure the name is unique.');
    } finally {
      setLoading(false);
    }
  };

  const filteredClassrooms = classrooms.filter(c => {
    // If classroom has populated department
    if (c.department && typeof c.department === 'object') {
       return c.department._id === selectedDepartment;
    }
    return c.department === selectedDepartment;
  });

  return (
    <div className="max-w-4xl space-y-6 pb-12">
      <div className="flex items-center gap-4">
        <Link to="/classroom/categories" className="p-2 hover:bg-slate-200 bg-slate-100 text-slate-600 rounded-full transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            {isEditing ? 'Update Classroom Category' : 'Create Classroom Category'}
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            {isEditing ? 'Modify the configuration for this classroom-level portal.' : 'Establish a new category targeted exclusively to students within a specific classroom.'}
          </p>
        </div>
      </div>

      {error && (
         <div className="bg-red-50 text-red-700 p-4 rounded-xl border border-red-100 font-medium flex items-center shadow-sm">
            {error}
         </div>
      )}
      
      {success && (
         <div className="bg-emerald-50 text-emerald-700 p-4 rounded-xl border border-emerald-100 font-medium flex items-center shadow-sm gap-2">
            <CheckCircle className="w-5 h-5" />
            {success}
         </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white border border-slate-200 shadow-sm rounded-2xl overflow-hidden">
        <div className="p-6 md:p-8 space-y-8">
          
          <div className="pb-6 border-b border-slate-100">
            <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2 mb-1">
              <GraduationCap className="w-5 h-5 text-primary-600" />
              Classroom Assignment
            </h3>
            <p className="text-slate-500 text-sm mb-6">First select a department, then select the specific classroom.</p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">Department Node <span className="text-red-500">*</span></label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Building2 className="h-4 w-4 text-slate-400" />
                  </div>
                  <select
                    required
                    value={selectedDepartment}
                    onChange={(e) => {
                       setSelectedDepartment(e.target.value);
                       setSelectedClassroom(''); // reset classroom on dept change
                    }}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all appearance-none"
                  >
                    <option value="" disabled>Select a Department</option>
                    {departments.map((dept) => (
                      <option key={dept._id} value={dept._id}>
                        {dept.name} ({dept.code})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">Target Classroom <span className="text-red-500">*</span></label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <GraduationCap className="h-4 w-4 text-slate-400" />
                  </div>
                  <select
                    required
                    disabled={!selectedDepartment}
                    value={selectedClassroom}
                    onChange={(e) => setSelectedClassroom(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all appearance-none disabled:opacity-50"
                  >
                    <option value="" disabled>Select a Classroom</option>
                    {filteredClassrooms.map((cls) => (
                      <option key={cls._id} value={cls._id}>
                        {cls.name} (Sem {cls.semester})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </div>

          <div className="pb-6 border-b border-slate-100">
            <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2 mb-1">
              <LayoutGrid className="w-5 h-5 text-primary-600" />
              Category Identification
            </h3>
            <p className="text-slate-500 text-sm mb-6">Set the fundamental naming parameters for the new information portal.</p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">Category Name <span className="text-red-500">*</span></label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <LayoutGrid className="h-4 w-4 text-slate-400" />
                  </div>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all"
                    placeholder="e.g. Lab Manuals"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">Category ID / Reference Code</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Hash className="h-4 w-4 text-slate-400" />
                  </div>
                  <input
                    type="text"
                    value={categoryCode}
                    onChange={(e) => setCategoryCode(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all"
                    placeholder="e.g. CLASS-MAT-01"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-6">
             <div>
               <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2 mb-1">
                 <Users className="w-5 h-5 text-primary-600" />
                 Target Audience Configuration
               </h3>
               <p className="text-slate-500 text-sm mb-6">Determine exactly who is authorized to view content hosted within this specific portal.</p>
               
               <div className="space-y-6">
                 {/* Students Toggle */}
                 <div className="flex items-center justify-between p-4 bg-slate-50 border border-slate-200 rounded-xl">
                    <div className="pr-4">
                       <h4 className="font-bold text-slate-800">Student Access</h4>
                       <p className="text-xs text-slate-500 mt-1">If enabled, ONLY students enrolled in the targeted classroom will have read-access to this category dashboard.</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer flex-shrink-0">
                      <input 
                        type="checkbox" 
                        className="sr-only peer" 
                        checked={targetStudents}
                        onChange={(e) => setTargetStudents(e.target.checked)}
                      />
                      <div className="w-14 h-7 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-primary-600"></div>
                    </label>
                 </div>

                 {targetStudents && (
                   <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
                     <div>
                        <h4 className="font-bold text-slate-800">Target Student Shift</h4>
                        <p className="text-xs text-slate-500 mt-1">Restrict category access to a specific student shift natively.</p>
                     </div>
                     <select 
                        value={shift}
                        onChange={(e) => setShift(e.target.value)}
                        className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all cursor-pointer text-sm font-semibold text-slate-700 shadow-sm"
                     >
                       <option value="Both">Both Shifts (Unified Access)</option>
                       <option value="Shift I">Shift I Only</option>
                       <option value="Shift II">Shift II Only</option>
                     </select>
                   </div>
                 )}

                 {/* Specific Staff Search System */}
                 <div className="space-y-3" ref={searchRef}>
                   <h4 className="font-bold text-slate-800">Assigned Staff Coordinators</h4>
                   <p className="text-xs text-slate-500">Search and map specific staff members or admins who require operational access.</p>
                   
                   <div className="relative">
                     <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                       <Search className="h-4 w-4 text-slate-400" />
                     </div>
                     <input
                       type="text"
                       value={staffSearch}
                       onChange={(e) => {
                         setStaffSearch(e.target.value);
                         setShowDropdown(true);
                       }}
                       onFocus={() => setShowDropdown(true)}
                       className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-primary-500 outline-none transition-all text-sm"
                       placeholder="Search staff members by name or email..."
                     />
                     
                     {/* Search Results Dropdown Loop */}
                     {showDropdown && staffSearch.length > 0 && (
                       <div className="absolute z-20 w-full mt-2 bg-white border border-slate-200 rounded-xl shadow-xl max-h-60 overflow-y-auto">
                         {staffList.filter(s => 
                           s.name.toLowerCase().includes(staffSearch.toLowerCase()) || 
                           (s.email && s.email.toLowerCase().includes(staffSearch.toLowerCase()))
                         ).length > 0 ? (
                           staffList.filter(s => 
                             s.name.toLowerCase().includes(staffSearch.toLowerCase()) || 
                             (s.email && s.email.toLowerCase().includes(staffSearch.toLowerCase()))
                           ).map(staff => (
                             <button
                               key={staff._id}
                               type="button"
                               onClick={() => handleSelectStaff(staff)}
                               className="w-full text-left px-4 py-3 hover:bg-slate-50 border-b border-slate-100 last:border-b-0 flex items-center justify-between group"
                             >
                               <div>
                                 <p className="text-sm font-semibold text-slate-800">{staff.name}</p>
                                 <p className="text-xs text-slate-500">{staff.role} {staff.email && `• ${staff.email}`}</p>
                               </div>
                               {allowedStaff.some(s => s._id === staff._id) ? (
                                 <Check className="w-4 h-4 text-primary-600" />
                               ) : (
                                 <Plus className="w-4 h-4 text-slate-300 group-hover:text-primary-600" />
                               )}
                             </button>
                           ))
                         ) : (
                           <div className="p-4 text-sm text-center text-slate-500">No staff found matching query.</div>
                         )}
                       </div>
                     )}
                   </div>

                   {/* Render selected mapped staff elements logically */}
                   {allowedStaff.length > 0 && (
                     <div className="flex flex-wrap gap-2 pt-2">
                       {allowedStaff.map(staff => (
                         <div key={staff._id} className="inline-flex items-center gap-2 px-3 py-1.5 bg-primary-50 text-primary-700 border border-primary-200 rounded-lg text-sm font-medium">
                           <span>{staff.name}</span>
                           <button 
                             type="button" 
                             onClick={() => handleRemoveStaff(staff._id)}
                             className="p-0.5 hover:bg-primary-200 rounded-full transition-colors"
                           >
                             <X className="w-3.5 h-3.5" />
                           </button>
                         </div>
                       ))}
                     </div>
                   )}
                 </div>
               </div>
             </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">Detailed Description <span className="text-red-500">*</span></label>
              <div className="relative">
                <textarea
                  required
                  rows="3"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all resize-none"
                  placeholder="Describe what type of posts belong in this category..."
                ></textarea>
              </div>
            </div>
          </div>
        </div>

        <div className="px-6 md:px-8 py-5 bg-slate-50 border-t border-slate-100 flex flex-col sm:flex-row justify-end items-center gap-3">
          <Link
            to="/classroom/categories"
            className="w-full sm:w-auto px-6 py-2.5 bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 text-sm font-bold rounded-xl transition-all text-center"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={loading}
            className="w-full sm:w-auto flex items-center justify-center gap-2 bg-primary-600 hover:bg-primary-700 text-white px-8 py-2.5 rounded-xl font-semibold shadow-sm shadow-primary-500/30 transition-colors text-sm disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {loading ? (
              <RefreshCw className="w-5 h-5 animate-spin" />
            ) : (
               <Save className="w-5 h-5" />
            )}
            {isEditing ? 'Save Configuration' : 'Establish Category Card'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateClassroomCategoryPage;
