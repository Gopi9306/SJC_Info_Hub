import React, { useState, useEffect } from 'react';
import { Calendar, Clock, MapPin, Search } from 'lucide-react';
import api from '../../services/api';

const CalendarPage = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      // Fetch user profile and posts concurrently
      const [postRes, meRes] = await Promise.all([
         api.get('/posts'),
         api.get('/auth/me')
      ]);
      
      const data = postRes.data;
      const savedReminders = meRes.data.savedReminders || [];

      // Filter posts that have either an eventDate or deadline and were saved by the user
      const eventPosts = data
        .filter(post => (post.eventDate || post.deadline) && savedReminders.includes(post._id))
        .sort((a, b) => {
           const dateA = new Date(a.eventDate || a.deadline);
           const dateB = new Date(b.eventDate || b.deadline);
           return dateA - dateB;
        });

      setEvents(eventPosts);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filteredEvents = events.filter(e => e.title.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Calendar className="w-6 h-6 text-primary-600" />
            Schedule & Calendar
          </h1>
          <p className="text-slate-500 text-sm mt-1">Track all upcoming academic milestones, exams, and departmental events.</p>
        </div>
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input 
            type="text" 
            placeholder="Search upcoming events..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all shadow-sm"
          />
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 overflow-hidden min-h-[500px]">
        {loading ? (
          <div className="py-20 flex justify-center">
            <div className="w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : filteredEvents.length === 0 ? (
          <div className="py-32 flex flex-col items-center justify-center text-center">
             <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
                <Calendar className="w-8 h-8 text-slate-300" />
             </div>
             <h3 className="text-lg font-bold text-slate-700">No Upcoming Events</h3>
             <p className="text-slate-500 text-sm max-w-sm mt-1">Your schedule is completely clear! Check back later for assignment deadlines or upcoming seminars.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredEvents.map((event) => {
              const eventDateObj = new Date(event.eventDate || event.deadline);
              const isDeadline = !!event.deadline;
              
              return (
                <div 
                  key={event._id} 
                  className="flex flex-col sm:flex-row gap-4 p-5 rounded-xl border border-slate-100 hover:border-primary-100 hover:bg-primary-50/20 hover:shadow-md transition-all group"
                >
                  <div className="flex-shrink-0 w-20 flex flex-col items-center justify-center bg-slate-50 rounded-lg p-2 border border-slate-200 text-center">
                     <span className="text-primary-600 font-bold text-xl leading-none">{eventDateObj.getDate()}</span>
                     <span className="text-slate-500 text-xs font-semibold uppercase tracking-widest mt-1">
                        {eventDateObj.toLocaleString('default', { month: 'short' })}
                     </span>
                     <span className="text-slate-400 text-[10px] uppercase font-bold mt-0.5">
                        {eventDateObj.getFullYear()}
                     </span>
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-md ${isDeadline ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'}`}>
                        {isDeadline ? 'Deadline' : 'Event'}
                      </span>
                      {event.category && (
                        <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-indigo-100 text-indigo-700 rounded-md">
                          {event.category.name}
                        </span>
                      )}
                    </div>
                    
                    <h3 className="text-lg font-bold text-slate-900 line-clamp-1">{event.title}</h3>
                    {event.description && (
                      <p className="text-slate-500 text-sm mt-1 line-clamp-2">{event.description}</p>
                    )}

                    <div className="flex flex-wrap items-center gap-4 mt-4 text-xs font-medium text-slate-500">
                      {(event.eventTime || eventDateObj) && (
                        <div className="flex items-center gap-1.5 bg-slate-100 px-2 py-1 rounded-md">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          {event.eventTime ? event.eventTime : eventDateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      )}
                      
                      {event.location && (
                        <div className="flex items-center gap-1.5 bg-slate-100 px-2 py-1 rounded-md">
                          <MapPin className="w-3.5 h-3.5 text-slate-400" />
                          <span className="truncate max-w-[150px]">{event.location}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default CalendarPage;
