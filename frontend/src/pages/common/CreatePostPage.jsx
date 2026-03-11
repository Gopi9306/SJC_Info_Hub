import React, { useState, useRef, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Save, Link as LinkIcon, Calendar, MapPin, FileUp } from 'lucide-react';
import api from '../../services/api';

const CreatePostPage = () => {
  const { categoryId, postId } = useParams();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  
  const isEditing = Boolean(postId);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Form State
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [eventTime, setEventTime] = useState('');
  const [location, setLocation] = useState('');
  const [link, setLink] = useState('');
  const [fileObj, setFileObj] = useState(null); // Actual binary file object
  const [existingFileUrl, setExistingFileUrl] = useState(''); // Tracking old file if no new one provided

  useEffect(() => {
     const fetchInitialData = async () => {
        if (isEditing) {
           try {
              const { data } = await api.get('/posts');
              const targetPost = data.find(p => p._id === postId);
              if (targetPost) {
                 setTitle(targetPost.title || '');
                 setSubject(targetPost.subject || '');
                 if (targetPost.eventDate) setEventDate(targetPost.eventDate.split('T')[0]);
                 setEventTime(targetPost.eventTime || '');
                 setLocation(targetPost.location || '');
                 setLink(targetPost.link || '');
                 setExistingFileUrl(targetPost.file || '');
              }
           } catch (error) {
              console.error("Failed to fetch initial post data", error);
           }
        }
     };
     fetchInitialData();
  }, [postId, isEditing]);

  const handleFileClick = () => {
    fileInputRef.current.click();
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFileObj(e.target.files[0]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Using FormData to natively transport physical document files
      const formData = new FormData();
      formData.append('title', title);
      formData.append('description', '');
      formData.append('category', categoryId);
      
      if (subject) formData.append('subject', subject);
      if (link) formData.append('link', link);
      if (eventDate) formData.append('eventDate', eventDate);
      if (eventTime) formData.append('eventTime', eventTime);
      if (location) formData.append('location', location);
      if (fileObj) formData.append('document', fileObj); 

      if (isEditing) {
         await api.put(`/posts/${postId}`, formData);
      } else {
         await api.post('/posts', formData);
      }
      
      navigate(-1);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create post');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-12">
      <div className="flex items-center gap-4 mb-8">
        <button type="button" onClick={() => navigate(-1)} className="p-2 hover:bg-slate-200 bg-slate-100 text-slate-600 rounded-full transition-colors group">
          <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
             {isEditing ? 'Update Information Post' : 'Create Information Post'}
          </h1>
          <p className="text-slate-500 text-sm mt-1">
             {isEditing ? 'Modify your previously deployed announcement, event, or file block.' : 'Publish a new headline, event, or file block to this category.'}
          </p>
        </div>
      </div>

      {error && (
         <div className="bg-red-50 text-red-700 p-4 rounded-xl border border-red-100 font-medium tracking-tight">
            {error}
         </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        
        <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-6 md:p-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             <div>
               <label className="block text-sm font-bold text-slate-800 mb-3">Headline Title</label>
               <input 
                 type="text" 
                 required
                 value={title}
                 onChange={e => setTitle(e.target.value)}
                 placeholder="e.g. Advanced Calculus - Week 4 Notes"
                 className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all text-slate-900 font-medium"
               />
             </div>
             <div>
               <label className="block text-sm font-bold text-slate-800 mb-3">Course / Subject (Optional)</label>
               <input 
                 type="text" 
                 value={subject}
                 onChange={e => setSubject(e.target.value)}
                 placeholder="e.g. Calculus 101"
                 className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all text-slate-900 font-medium"
               />
             </div>
          </div>
        </div>

        {/* Event Details Card */}
        <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-6 md:p-8">
          <div className="flex items-center gap-2 mb-6">
            <Calendar className="w-5 h-5 text-primary-600" />
            <h3 className="text-sm font-bold text-slate-900">Program Details</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-2">Program Start Date</label>
              <div className="relative">
                 <input 
                   type="date" 
                   value={eventDate}
                   onChange={e => setEventDate(e.target.value)}
                   className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none transition-all text-sm text-slate-700"
                 />
                 <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-2">Program End Date</label>
              <div className="relative">
                 <input 
                   type="date" 
                   value={eventTime}
                   onChange={e => setEventTime(e.target.value)}
                   className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none transition-all text-sm text-slate-700"
                 />
                 <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-2">Location</label>
              <div className="relative">
                 <input 
                   type="text" 
                   value={location}
                   onChange={e => setLocation(e.target.value)}
                   placeholder="e.g. Auditorium A or Virtual"
                   className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none transition-all text-sm text-slate-700"
                 />
                 <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-2">Program Link (URL)</label>
              <div className="relative">
                 <input 
                   type="url" 
                   value={link}
                   onChange={e => setLink(e.target.value)}
                   placeholder="https://zoom.us/j/..."
                   className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none transition-all text-sm text-slate-700"
                 />
                 <LinkIcon className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>
          </div>
        </div>

        {/* Content Files Card */}
        <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-6 md:p-8">
          <h3 className="text-sm font-bold text-slate-900 mb-6">Content Files</h3>
          
          <div 
            onClick={handleFileClick}
            className="border-2 border-dashed border-slate-200 bg-slate-50/50 hover:bg-slate-50 rounded-xl p-10 flex flex-col items-center justify-center text-center cursor-pointer transition-colors"
          >
            <div className="w-12 h-12 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center mb-4">
               <FileUp className="w-6 h-6" />
            </div>
            <p className="font-semibold text-slate-800 mb-1">Drag and drop files here</p>
            <p className="text-xs text-slate-500 mb-6">PDF, DOCX, or PPT up to 50MB</p>
            
            <button type="button" className="px-5 py-2.5 border border-slate-200 bg-white text-slate-700 text-sm font-bold rounded-lg shadow-sm hover:bg-slate-50 transition-colors pointer-events-none">
              Browse Files
            </button>
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileChange} 
              className="hidden" 
              accept=".pdf,.docx,.doc,.ppt,.pptx"
            />
            {fileObj ? (
               <p className="mt-4 text-sm font-medium text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-100">Selected: {fileObj.name}</p>
            ) : existingFileUrl ? (
               <p className="mt-4 text-sm font-medium text-blue-600 bg-blue-50 px-3 py-1.5 rounded-lg border border-blue-100">Action: Current File Bound. Upload a new file to override.</p>
            ) : null}
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-4">
          <button type="button" onClick={() => navigate(-1)} className="px-6 py-2.5 text-sm font-bold text-slate-600 hover:bg-slate-200 bg-slate-100 rounded-xl transition-colors">
            Cancel
          </button>
          <button 
            type="submit" 
            disabled={loading}
            className="px-8 py-2.5 bg-primary-600 hover:bg-primary-700 text-white text-sm font-bold rounded-xl transition-colors shadow-sm shadow-primary-500/30 flex items-center gap-2"
          >
            {loading ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div> : <Save className="w-4 h-4" />}
            {isEditing ? 'Deploy Updates' : 'Publish Globally'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreatePostPage;
