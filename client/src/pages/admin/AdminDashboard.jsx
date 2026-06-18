import { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { Clock, Users, FileText, Activity, CheckCircle2, Download, AlertTriangle, Key } from 'lucide-react';
import { format } from 'date-fns';

const AdminDashboard = () => {
  const [stats, setStats] = useState({ pending: 0, outside: 0, approved: 0, pendingGuests: 0 });
  const [recentApproved, setRecentApproved] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const config = { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } };
        const [pendingRes, outsideRes, allRes, guestsRes] = await Promise.all([
          axios.get('http://localhost:5001/api/admin/requests/pending', config),
          axios.get('http://localhost:5001/api/admin/currently-out', config),
          axios.get('http://localhost:5001/api/admin/requests', config),
          axios.get('http://localhost:5001/api/guest-passes/pending', config)
        ]);
        
        const approvedRequests = allRes.data.filter(r => r.status === 'approved' && r.outStatus === 'not_left');

        setStats({
          pending: pendingRes.data.length,
          outside: outsideRes.data.length,
          approved: approvedRequests.length,
          pendingGuests: guestsRes.data.length
        });
        
        setRecentApproved(approvedRequests.slice(0, 5));
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const handleExport = async () => {
    try {
      const config = { 
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        responseType: 'blob'
      };
      const response = await axios.get('http://localhost:5001/api/reports/export', config);
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'outpasses_report.csv');
      document.body.appendChild(link);
      link.click();
      
      link.parentNode.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Export failed:', error);
      alert('Failed to export report');
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Warden Dashboard</h1>
          <p className="text-sm text-slate-500 mt-1">Overview of campus gate operations and pending approvals.</p>
        </div>
        <button onClick={handleExport} className="flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 text-white px-5 py-2.5 rounded-xl text-sm font-bold transition-all shadow-sm">
          <Download className="w-4 h-4" />
          Export Report
        </button>
      </div>
      
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Pending Requests Card */}
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200 hover:shadow-md transition-all relative overflow-hidden group">
          <div className="absolute top-0 right-0 -mt-6 -mr-6 w-32 h-32 bg-amber-500 rounded-full opacity-10 blur-2xl group-hover:opacity-20 transition-opacity"></div>
          <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center mb-4 border border-amber-100 shadow-sm">
            <Clock className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 mb-1">Pending</h3>
          <p className="text-slate-500 text-xs mb-4">Requests awaiting review.</p>
          <div className="flex items-center justify-between mt-auto pt-4 border-t border-slate-100">
             <div className="text-2xl font-black text-slate-900">{loading ? '-' : stats.pending}</div>
             <Link to="/admin/pending" className="bg-amber-100 text-amber-700 font-bold px-3 py-1.5 text-sm rounded-xl hover:bg-amber-200 transition-colors">Review</Link>
          </div>
        </div>

        {/* Approved Not Left Card */}
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200 hover:shadow-md transition-all relative overflow-hidden group">
          <div className="absolute top-0 right-0 -mt-6 -mr-6 w-32 h-32 bg-emerald-500 rounded-full opacity-10 blur-2xl group-hover:opacity-20 transition-opacity"></div>
          <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center mb-4 border border-emerald-100 shadow-sm">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 mb-1">Approved</h3>
          <p className="text-slate-500 text-xs mb-4">Approved but haven't left.</p>
          <div className="flex items-center justify-between mt-auto pt-4 border-t border-slate-100">
             <div className="text-2xl font-black text-slate-900">{loading ? '-' : stats.approved}</div>
             <div className="text-emerald-500"><CheckCircle2 className="w-5 h-5"/></div>
          </div>
        </div>

        {/* Currently Outside Card */}
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200 hover:shadow-md transition-all relative overflow-hidden group">
          <div className="absolute top-0 right-0 -mt-6 -mr-6 w-32 h-32 bg-indigo-500 rounded-full opacity-10 blur-2xl group-hover:opacity-20 transition-opacity"></div>
          <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center mb-4 border border-indigo-100 shadow-sm">
            <Users className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 mb-1">Currently Out</h3>
          <p className="text-slate-500 text-xs mb-4">Students outside campus.</p>
          <div className="flex items-center justify-between mt-auto pt-4 border-t border-slate-100">
             <div className="text-2xl font-black text-slate-900">{loading ? '-' : stats.outside}</div>
             <Link to="/admin/out" className="bg-indigo-100 text-indigo-700 font-bold px-3 py-1.5 text-sm rounded-xl hover:bg-indigo-200 transition-colors">Monitor</Link>
          </div>
        </div>

        {/* Movement History Card */}
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200 hover:shadow-md transition-all relative overflow-hidden group">
          <div className="absolute top-0 right-0 -mt-6 -mr-6 w-32 h-32 bg-slate-500 rounded-full opacity-10 blur-2xl group-hover:opacity-20 transition-opacity"></div>
          <div className="w-12 h-12 bg-slate-100 text-slate-600 rounded-2xl flex items-center justify-center mb-4 border border-slate-200 shadow-sm">
            <FileText className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 mb-1">History</h3>
          <p className="text-slate-500 text-xs mb-4">Full campus gate logs.</p>
          <div className="flex items-center justify-between mt-auto pt-4 border-t border-slate-100">
             <Activity className="w-6 h-6 text-slate-300" />
             <Link to="/admin/history" className="bg-slate-100 text-slate-700 font-bold px-3 py-1.5 text-sm rounded-xl hover:bg-slate-200 transition-colors">View Logs</Link>
          </div>
        </div>

        {/* Defaulters Card */}
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-red-200 hover:shadow-md transition-all relative overflow-hidden group">
          <div className="absolute top-0 right-0 -mt-6 -mr-6 w-32 h-32 bg-red-500 rounded-full opacity-10 blur-2xl group-hover:opacity-20 transition-opacity"></div>
          <div className="w-12 h-12 bg-red-50 text-red-600 rounded-2xl flex items-center justify-center mb-4 border border-red-100 shadow-sm">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 mb-1">Defaulters</h3>
          <p className="text-slate-500 text-xs mb-4">Students past late return time.</p>
          <div className="flex items-center justify-between mt-auto pt-4 border-t border-slate-100">
             <Link to="/admin/defaulters" className="bg-red-100 text-red-700 font-bold px-3 py-1.5 text-sm rounded-xl hover:bg-red-200 transition-colors w-full text-center">View List</Link>
          </div>
        </div>

        {/* Guest Passes Card */}
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200 hover:shadow-md transition-all relative overflow-hidden group">
          <div className="absolute top-0 right-0 -mt-6 -mr-6 w-32 h-32 bg-fuchsia-500 rounded-full opacity-10 blur-2xl group-hover:opacity-20 transition-opacity"></div>
          <div className="w-12 h-12 bg-fuchsia-50 text-fuchsia-600 rounded-2xl flex items-center justify-center mb-4 border border-fuchsia-100 shadow-sm">
            <Key className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 mb-1">Guest Passes</h3>
          <p className="text-slate-500 text-xs mb-4">Manage visitor access.</p>
          <div className="flex items-center justify-between mt-auto pt-4 border-t border-slate-100">
             <div className="text-2xl font-black text-slate-900">{loading ? '-' : stats.pendingGuests}</div>
             <Link to="/admin/guests" className="bg-fuchsia-100 text-fuchsia-700 font-bold px-3 py-1.5 text-sm rounded-xl hover:bg-fuchsia-200 transition-colors">Manage</Link>
          </div>
        </div>
      </div>

      {/* Approved Passes List */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-900">Recent Approved Passes (Not Left Yet)</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Student</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Destination</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {recentApproved.length === 0 ? (
                <tr>
                  <td colSpan="3" className="px-6 py-10 text-center text-slate-500 text-sm">No approved passes awaiting exit.</td>
                </tr>
              ) : (
                recentApproved.map((pass) => (
                  <tr key={pass._id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-bold text-slate-900">{pass.student?.name}</div>
                      <div className="text-xs text-indigo-600 font-semibold mt-0.5">{pass.student?.rollNumber}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm font-semibold text-slate-900">{pass.destination}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-semibold text-slate-900">{format(new Date(pass.date), 'MMM dd, yyyy')}</div>
                      <div className="text-xs text-slate-500 mt-0.5">{pass.leaveTime} - {pass.returnTime}</div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};

export default AdminDashboard;
