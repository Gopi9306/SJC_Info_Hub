import React from 'react';
import { Layers, Briefcase, GraduationCap, ChevronRight, Settings } from 'lucide-react';
import { Link } from 'react-router-dom';

const SectionsPage = () => {
  const cards = [
    {
       title: 'Common Information',
       description: 'Manage centralized college-wide announcements, scholarship notices, exams, and mass broadcasts securely.',
       icon: <Layers className="w-8 h-8 text-indigo-600" />,
       bg: 'bg-indigo-50',
       border: 'border-indigo-100',
       linkText: 'Configure Common',
       path: '/common/categories'
    },
    {
       title: 'Department Information',
       description: 'Control departmental segregation, syllabus distribution parameters, and faculty-to-student communication streams.',
       icon: <Briefcase className="w-8 h-8 text-emerald-600" />,
       bg: 'bg-emerald-50',
       border: 'border-emerald-100',
       linkText: 'Configure Departments',
       path: '/department/categories'
    },
    {
       title: 'Classroom Information',
       description: 'Operate deep-level sectional parameters, semantic classroom distributions, and assignment hubs dynamically.',
       icon: <GraduationCap className="w-8 h-8 text-amber-600" />,
       bg: 'bg-amber-50',
       border: 'border-amber-100',
       linkText: 'Configure Classrooms',
       path: '/classroom/categories'
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">System Sections</h1>
          <p className="text-slate-500 text-sm mt-1">Select an architectural node to manage its respective categories and structural bounds.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
         {cards.map((card, idx) => (
            <div key={idx} className={`rounded-2xl border ${card.border} bg-white shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 overflow-hidden flex flex-col`}>
               <div className="p-6 md:p-8 flex-1">
                  <div className={`w-16 h-16 rounded-2xl ${card.bg} flex items-center justify-center mb-6`}>
                     {card.icon}
                  </div>
                  <h3 className="text-xl font-bold text-slate-800 mb-2">{card.title}</h3>
                  <p className="text-slate-500 text-sm leading-relaxed">
                     {card.description}
                  </p>
               </div>
               <div className="px-6 md:px-8 py-4 bg-slate-50 border-t border-slate-100 flex justify-between items-center">
                  <div className="flex -space-x-2">
                     {[1,2,3].map(i => (
                        <div key={i} className="w-7 h-7 rounded-full bg-slate-200 border-2 border-white flex items-center justify-center text-[10px] font-bold text-slate-500">
                           <Settings className="w-3 h-3"/>
                        </div>
                     ))}
                  </div>
                  <Link 
                     to={card.path} 
                     className="text-sm font-bold text-slate-700 hover:text-primary-600 flex items-center transition-colors"
                  >
                     {card.linkText} <ChevronRight className="w-4 h-4 ml-1" />
                  </Link>
               </div>
            </div>
         ))}
      </div>
    </div>
  );
};

export default SectionsPage;
