import { useState, useEffect } from 'react';
import axios from 'axios';
import { AlertTriangle, Clock, MapPin, Phone } from 'lucide-react';
import { format } from 'date-fns';

const Defaulters = () => {
  const [defaulters, setDefaulters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lateTime, setLateTime] = useState('23:00');

  useEffect(() => {
    const fetchDefaulters = async () => {
      try {
        const config = { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } };
        
        const settingsRes = await axios.get('http://localhost:5001/api/settings', config);
        const timeLimit = settingsRes.data.lateReturnTime || '23:00';
        setLateTime(timeLimit);
        
        const res = await axios.get('http://localhost:5001/api/admin/currently-out', config);
        
        const now = new Date();
        const currentTimeString = format(now, 'HH:mm');

        const lateStudents = res.data.filter(pass => {
           const targetTime = pass.returnTime || timeLimit;
           return currentTimeString > targetTime;
        });
        
        setDefaulters(lateStudents);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchDefaulters();
  }, []);

  const handleUpdateLateTime = async () => {
    try {
      const config = { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } };
      await axios.put('http://localhost:5001/api/settings', { key: 'lateReturnTime', value: lateTime }, config);
      alert('Late return time updated successfully! Refreshing list...');
      window.location.reload();
    } catch (error) {
      console.error(error);
      alert('Failed to update late return time.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-red-100 text-red-600 rounded-2xl flex items-center justify-center">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Defaulters List</h1>
            <p className="text-sm text-slate-500">Students outside past {lateTime} or their return time.</p>
          </div>
        </div>
        
        <div className="flex items-center gap-2 bg-white p-2 rounded-xl border border-slate-200 shadow-sm">
          <span className="text-sm font-semibold text-slate-600 px-2">Late Time Limit:</span>
          <input 
            type="time" 
            value={lateTime} 
            onChange={(e) => setLateTime(e.target.value)} 
            className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-sm font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <button 
            onClick={handleUpdateLateTime}
            className="bg-slate-900 text-white px-4 py-1.5 rounded-lg text-sm font-bold hover:bg-slate-800 transition-colors"
          >
            Save
          </button>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-slate-500">Loading defaulters...</div>
        ) : defaulters.length === 0 ? (
          <div className="p-10 text-center flex flex-col items-center">
            <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
              <Clock className="w-8 h-8 text-slate-300" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-1">No Defaulters</h3>
            <p className="text-slate-500 text-sm">Everyone is inside the campus.</p>
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {defaulters.map((pass) => (
              <li key={pass._id} className="p-6 hover:bg-slate-50/50 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-full bg-red-100 text-red-600 flex items-center justify-center font-bold">
                    {pass.student?.name?.charAt(0)}
                  </div>
                  <div>
                    <h4 className="text-lg font-bold text-slate-900">{pass.student?.name}</h4>
                    <div className="flex items-center gap-3 mt-1 text-sm text-slate-500">
                      <span className="font-semibold text-indigo-600">{pass.student?.rollNumber}</span>
                      <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5"/> {pass.destination}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-4 bg-slate-50 px-4 py-2 rounded-xl border border-slate-100">
                  <div className="text-sm">
                    <p className="text-slate-500 text-xs font-semibold">Expected Return</p>
                    <p className="font-bold text-slate-900">{pass.returnTime || lateTime}</p>
                  </div>
                  <div className="h-8 w-px bg-slate-200"></div>
                  <a href={`tel:${pass.student?.phone}`} className="flex items-center gap-2 text-indigo-600 font-bold text-sm bg-indigo-50 px-3 py-1.5 rounded-lg hover:bg-indigo-100">
                    <Phone className="w-4 h-4" />
                    Call
                  </a>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default Defaulters;
