import { useState, useEffect } from 'react';
import axios from 'axios';
import { format } from 'date-fns';
import clsx from 'clsx';
import { History as HistoryIcon, Home, MapPin, Key } from 'lucide-react';

const History = () => {
  const [logs, setLogs] = useState([]);
  const [guestLogs, setGuestLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('local'); // 'local', 'home', or 'guest'

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const config = { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } };
        const [outpassRes, guestRes] = await Promise.all([
          axios.get('http://localhost:5001/api/admin/history', config),
          axios.get('http://localhost:5001/api/guest-passes/history', config)
        ]);
        setLogs(outpassRes.data);
        setGuestLogs(guestRes.data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, []);

  if (loading) return <div className="flex items-center justify-center h-64 text-slate-500">Loading history logs...</div>;

  const filteredLogs = logs.filter(pass => {
    if (activeTab === 'local') return pass.passType === 'local' || pass.passType === 'emergency' || !pass.passType;
    if (activeTab === 'home') return pass.passType === 'out_of_station' || pass.passType === 'home_leave';
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto animate-in fade-in duration-500 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-emerald-100 text-emerald-600 p-2.5 rounded-xl">
            <HistoryIcon className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Movement History Register</h1>
            <p className="text-sm text-slate-500 mt-1">Complete logs of all student entries and exits.</p>
          </div>
        </div>
      </div>
      
      <div className="bg-white shadow-sm border border-slate-200 rounded-2xl overflow-hidden">
        {/* Register Tabs */}
        <div className="flex border-b border-slate-200">
          <button 
            onClick={() => setActiveTab('local')}
            className={clsx(
              "flex-1 py-4 text-sm font-bold flex items-center justify-center gap-2 transition-colors border-b-2",
              activeTab === 'local' ? "border-indigo-600 text-indigo-700 bg-indigo-50/50" : "border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-50"
            )}
          >
            <MapPin className="w-4 h-4" />
            Local Passes Register
          </button>
          <button 
            onClick={() => setActiveTab('home')}
            className={clsx(
              "flex-1 py-4 text-sm font-bold flex items-center justify-center gap-2 transition-colors border-b-2",
              activeTab === 'home' ? "border-indigo-600 text-indigo-700 bg-indigo-50/50" : "border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-50"
            )}
          >
            <Home className="w-4 h-4" />
            Home (Out of Station) Register
          </button>
          <button 
            onClick={() => setActiveTab('guest')}
            className={clsx(
              "flex-1 py-4 text-sm font-bold flex items-center justify-center gap-2 transition-colors border-b-2",
              activeTab === 'guest' ? "border-indigo-600 text-indigo-700 bg-indigo-50/50" : "border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-50"
            )}
          >
            <Key className="w-4 h-4" />
            Guest Passes Register
          </button>
        </div>

        {activeTab === 'guest' ? (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Guest</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Host Student</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Entry Time</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Exit Time</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-100">
                {guestLogs.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="px-6 py-16 text-center text-slate-500 font-medium">No guest records found.</td>
                  </tr>
                ) : (
                  guestLogs.map((pass) => (
                    <tr key={pass._id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="font-bold text-slate-900">{pass.guestName} <span className="text-xs font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md ml-1">{pass.relation || 'Guest'}</span></div>
                        <div className="text-xs font-semibold text-indigo-600 mt-0.5">{pass.guestPhone}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-semibold text-slate-900">{pass.student?.name}</div>
                        <div className="text-xs text-slate-500 mt-0.5">{pass.student?.hostel}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-xs font-semibold text-slate-500 mt-0.5">{format(new Date(pass.entryTime), 'MMM dd, yyyy')}</div>
                        <div className="text-sm font-bold text-amber-600">{format(new Date(pass.entryTime), 'hh:mm:ss a')}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {pass.exitTime ? (
                          <>
                            <div className="text-xs font-semibold text-slate-500 mt-0.5">{format(new Date(pass.exitTime), 'MMM dd, yyyy')}</div>
                            <div className="text-sm font-bold text-emerald-600">{format(new Date(pass.exitTime), 'hh:mm:ss a')}</div>
                          </>
                        ) : (
                          <span className="text-xs font-bold text-slate-400 bg-slate-100 px-2 py-1 rounded-md uppercase border border-slate-200">
                            Still Inside
                          </span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Student</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Destination</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">OUT Time</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">IN Time</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Approved By</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-slate-100">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-16 text-center text-slate-500 font-medium">No movement records found in this register.</td>
                </tr>
              ) : (
                filteredLogs.map((pass) => (
                  <tr key={pass._id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="font-bold text-slate-900">{pass.student?.name}</div>
                      <div className="text-xs font-semibold text-indigo-600 mt-0.5">{pass.student?.rollNumber}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-semibold text-slate-900">{pass.destination}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {activeTab === 'home' && <div className="text-xs font-semibold text-slate-500 mt-0.5">{format(new Date(pass.markedOutAt), 'MMM dd, yyyy')}</div>}
                      <div className="text-sm font-bold text-amber-600">{format(new Date(pass.markedOutAt), 'hh:mm:ss a')}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {pass.markedInAt ? (
                        <>
                          {activeTab === 'home' && <div className="text-xs font-semibold text-slate-500 mt-0.5">{format(new Date(pass.markedInAt), 'MMM dd, yyyy')}</div>}
                          <div className="text-sm font-bold text-emerald-600">{format(new Date(pass.markedInAt), 'hh:mm:ss a')}</div>
                        </>
                      ) : (
                        <span className="text-xs font-bold text-slate-400 bg-slate-100 px-2 py-1 rounded-md uppercase border border-slate-200">
                          Still Out
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-slate-700">
                      {pass.approvedBy?.name || 'Unknown'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        )}
      </div>
    </div>
  );
};

export default History;
