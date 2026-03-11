import React, { useState, useEffect } from 'react';
import { Download, Search, FileText, ExternalLink, Calendar as CalendarIcon, File } from 'lucide-react';
import api from '../../services/api';

const DownloadsPage = () => {
  const [downloads, setDownloads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchDownloads();
  }, []);

  const fetchDownloads = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/posts');
      
      // Filter posts that specifically contain files or external resource links
      const downloadPosts = data.filter(post => post.file || post.link);
      setDownloads(downloadPosts);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filtered = downloads.filter(d => 
    d.title.toLowerCase().includes(search.toLowerCase()) || 
    (d.description && d.description.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Download className="w-6 h-6 text-primary-600" />
            Downloads Archive
          </h1>
          <p className="text-slate-500 text-sm mt-1">Access and download class materials, assignments, and structural documents.</p>
        </div>
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input 
            type="text" 
            placeholder="Search documents..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all shadow-sm"
          />
        </div>
      </div>

      {loading ? (
        <div className="py-20 flex justify-center bg-white rounded-2xl border border-slate-200">
          <div className="w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : filtered.length === 0 ? (
        <div className="py-32 flex flex-col items-center justify-center text-center bg-white rounded-2xl border border-slate-200">
           <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4 border border-slate-100 shadow-sm">
              <Download className="w-8 h-8 text-slate-300" />
           </div>
           <h3 className="text-lg font-bold text-slate-700">No Documents Found</h3>
           <p className="text-slate-500 text-sm max-w-sm mt-1">There are currently no active files or assignment downloads deployed to your account.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((item) => {
            const isFile = !!item.file;
            const isLink = !!item.link;

            return (
              <div 
                key={item._id} 
                className="bg-white border flex flex-col justify-between border-slate-200 rounded-2xl p-6 shadow-sm hover:shadow-lg hover:border-primary-100 hover:bg-primary-50/10 transition-all duration-300 group"
              >
                <div>
                  <div className="flex items-start justify-between mb-4">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-transform duration-300 group-hover:scale-110 ${isFile ? 'bg-indigo-50 text-indigo-500' : 'bg-amber-50 text-amber-500'}`}>
                      {isFile ? <FileText className="w-6 h-6" /> : <ExternalLink className="w-6 h-6" />}
                    </div>
                    {item.category && (
                      <span className="px-2 py-1 bg-slate-100 text-slate-600 text-[10px] font-bold uppercase tracking-wider rounded-md border border-slate-200">
                        {item.category.name}
                      </span>
                    )}
                  </div>
                  
                  <h3 className="text-lg font-bold text-slate-800 mb-2 line-clamp-2 leading-tight group-hover:text-primary-600 transition-colors">
                    {item.title}
                  </h3>
                  
                  {item.description && (
                    <p className="text-sm text-slate-500 line-clamp-3 mb-6">
                      {item.description}
                    </p>
                  )}
                </div>

                <div className="mt-auto">
                  <div className="flex items-center gap-2 mb-4 text-xs font-semibold text-slate-400 uppercase tracking-widest">
                    <CalendarIcon className="w-3.5 h-3.5" />
                    {new Date(item.createdAt).toLocaleDateString(undefined, {
                      year: 'numeric', month: 'short', day: 'numeric'
                    })}
                  </div>
                  
                  {isFile ? (
                    <a 
                      href={item.file} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="w-full flex items-center justify-center gap-2 bg-indigo-50 hover:bg-indigo-600 text-indigo-700 hover:text-white px-4 py-2.5 rounded-xl font-bold transition-colors border border-indigo-100 shadow-sm outline-none"
                    >
                      <Download className="w-4 h-4" />
                      Download File
                    </a>
                  ) : (
                    <a 
                      href={item.link} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="w-full flex items-center justify-center gap-2 bg-amber-50 hover:bg-amber-500 text-amber-700 hover:text-white px-4 py-2.5 rounded-xl font-bold transition-colors border border-amber-100 shadow-sm outline-none"
                    >
                      <ExternalLink className="w-4 h-4" />
                      Open Resource
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default DownloadsPage;
