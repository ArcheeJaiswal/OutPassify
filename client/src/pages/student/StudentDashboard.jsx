import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { Link } from 'react-router-dom';
import { FileText, Clock, QrCode, ArrowRight, Activity, CheckCircle2, XCircle, Shield, Key } from 'lucide-react';
import axios from 'axios';
import { format } from 'date-fns';
import clsx from 'clsx';

const StudentDashboard = () => {
  const { user } = useContext(AuthContext);
  const [activePass, setActivePass] = useState(null);
  const [recentPasses, setRecentPasses] = useState([]);
  const [stats, setStats] = useState({ total: 0, pending: 0, approved: 0, rejected: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const config = { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } };
        
        // Fetch active pass
        const activeRes = await axios.get('http://localhost:5001/api/outpass/my-active-pass', config);
        setActivePass(activeRes.data);

        // Fetch all passes for stats and recent activity
        const passesRes = await axios.get('http://localhost:5001/api/outpass/my-requests', config);
        const passes = passesRes.data;
        
        // Calculate stats
        const pending = passes.filter(p => p.status === 'pending').length;
        const approved = passes.filter(p => p.status === 'approved').length;
        const rejected = passes.filter(p => p.status === 'rejected').length;
        setStats({ total: passes.length, pending, approved, rejected });

        // Get 5 most recent
        setRecentPasses(passes.slice(0, 5));
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  const getStatusBadge = (status) => {
    const styles = {
      pending: 'bg-amber-100 text-amber-800 border-amber-200',
      approved: 'bg-emerald-100 text-emerald-800 border-emerald-200',
      rejected: 'bg-red-100 text-red-800 border-red-200',
      completed: 'bg-slate-100 text-slate-800 border-slate-200'
    };
    return <span className={clsx("px-2.5 py-1 text-xs font-semibold rounded-full border capitalize inline-block", styles[status])}>{status}</span>;
  };

  if (loading) {
    return <div className="flex items-center justify-center h-64 text-slate-500">Loading your dashboard...</div>;
  }

  return (
    <div className="grid lg:grid-cols-3 gap-8 items-start animate-in fade-in duration-500">
      
      {/* LEFT COLUMN (Main Content) */}
      <div className="lg:col-span-2 space-y-8">
        
        {/* Top Greeting */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Welcome back, {user?.name.split(' ')[0]} 👋</h1>
            <p className="mt-1 text-slate-500">Manage your outpass requests and campus gate activity.</p>
          </div>
        </div>

        {/* Hero Card: Active Pass */}
        {activePass ? (
          <div className="bg-emerald-600 rounded-3xl shadow-lg overflow-hidden relative">
            <div className="absolute top-0 right-0 -mt-4 -mr-4 w-48 h-48 bg-emerald-500 rounded-full opacity-50 blur-3xl"></div>
            <div className="p-8 md:p-10 relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="text-white">
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-500/30 border border-emerald-400/30 rounded-full text-sm font-medium mb-4 shadow-sm">
                  <span className="w-2 h-2 rounded-full bg-emerald-300 animate-pulse"></span>
                  {activePass.outStatus === 'outside' ? 'Return Pass' : 'Active Gate Pass'}
                </div>
                <h2 className="text-3xl font-bold mb-2">{activePass.destination}</h2>
                <p className="text-emerald-100 font-medium">Valid until: {activePass.returnTime || 'Anytime'}</p>
              </div>
              <Link to="/student/active" className="bg-white text-emerald-700 hover:bg-emerald-50 font-semibold px-6 py-3.5 rounded-xl shadow-sm transition-all hover:shadow-md hover:-translate-y-0.5 flex items-center gap-2 whitespace-nowrap">
                <QrCode className="w-5 h-5" />
                Show QR Code
              </Link>
            </div>
          </div>
        ) : (
          <div className="bg-white border border-slate-200 rounded-3xl p-8 md:p-10 text-center shadow-sm relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-50/50 to-white/50 pointer-events-none"></div>
            <div className="relative z-10 max-w-md mx-auto">
              <div className="w-16 h-16 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-indigo-100 shadow-sm">
                <Shield className="w-8 h-8" />
              </div>
              <h2 className="text-xl font-bold text-slate-900 mb-2">No Active Passes</h2>
              <p className="text-slate-500 mb-6">You currently don't have any approved outpasses. Planning to leave campus?</p>
              <Link to="/student/request" className="inline-flex items-center gap-2 bg-indigo-600 text-white hover:bg-indigo-700 px-6 py-3 rounded-xl font-medium shadow-sm transition-all hover:shadow hover:-translate-y-0.5">
                <FileText className="w-5 h-5" />
                Request New Pass
              </Link>
            </div>
          </div>
        )}

        {/* Stats Grid - Now naturally smaller inside the 2/3 column! */}
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
          <Link to="/student/passes" className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm transition-all hover:shadow-md hover:-translate-y-0.5 group">
            <div className="flex justify-between items-start mb-4">
              <p className="text-sm font-semibold text-slate-500 group-hover:text-indigo-600 transition-colors">Total Requests</p>
              <div className="p-2 bg-slate-50 rounded-lg group-hover:bg-indigo-50 transition-colors"><Activity className="w-5 h-5 text-slate-400 group-hover:text-indigo-500" /></div>
            </div>
            <p className="text-3xl font-bold text-slate-900">{stats.total}</p>
          </Link>
          <Link to="/student/passes" className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm transition-all hover:shadow-md hover:-translate-y-0.5 group">
            <div className="flex justify-between items-start mb-4">
              <p className="text-sm font-semibold text-slate-500 group-hover:text-amber-600 transition-colors">Pending</p>
              <div className="p-2 bg-amber-50 rounded-lg"><Clock className="w-5 h-5 text-amber-500" /></div>
            </div>
            <p className="text-3xl font-bold text-slate-900">{stats.pending}</p>
          </Link>
          <Link to="/student/passes" className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm transition-all hover:shadow-md hover:-translate-y-0.5 group">
            <div className="flex justify-between items-start mb-4">
              <p className="text-sm font-semibold text-slate-500 group-hover:text-emerald-600 transition-colors">Approved</p>
              <div className="p-2 bg-emerald-50 rounded-lg"><CheckCircle2 className="w-5 h-5 text-emerald-500" /></div>
            </div>
            <p className="text-3xl font-bold text-slate-900">{stats.approved}</p>
          </Link>
          <Link to="/student/passes" className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm transition-all hover:shadow-md hover:-translate-y-0.5 group">
            <div className="flex justify-between items-start mb-4">
              <p className="text-sm font-semibold text-slate-500 group-hover:text-red-600 transition-colors">Rejected</p>
              <div className="p-2 bg-red-50 rounded-lg"><XCircle className="w-5 h-5 text-red-500" /></div>
            </div>
            <p className="text-3xl font-bold text-slate-900">{stats.rejected}</p>
          </Link>
        </div>

        {/* Recent Activity */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-slate-900">Recent Activity</h3>
            <Link to="/student/passes" className="text-sm font-medium text-indigo-600 hover:text-indigo-700 flex items-center gap-1 transition-colors">
              View all <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Date</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Destination & Purpose</th>
                    <th className="px-6 py-4 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {recentPasses.length === 0 ? (
                    <tr>
                      <td colSpan="3" className="px-6 py-10 text-center text-slate-500 text-sm">No recent activity found.</td>
                    </tr>
                  ) : (
                    recentPasses.map((pass) => (
                      <tr key={pass._id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-semibold text-slate-900">{format(new Date(pass.date), 'MMM dd, yyyy')}</div>
                          <div className="text-xs text-slate-500 font-medium mt-0.5">{pass.markedOutAt ? format(new Date(pass.markedOutAt), 'HH:mm') : pass.leaveTime} - {pass.markedInAt ? format(new Date(pass.markedInAt), 'HH:mm') : pass.returnTime}</div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm font-semibold text-slate-900">{pass.destination}</div>
                          <div className="text-xs text-slate-500 truncate max-w-[200px] mt-0.5">{pass.reason}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right">
                          {getStatusBadge(pass.status)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

      </div>

      {/* RIGHT COLUMN (Profile Section) */}
      <div className="space-y-6">
        <h3 className="text-lg font-bold text-slate-900">My Profile</h3>
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
          <div className="h-24 bg-gradient-to-r from-indigo-500 to-indigo-600"></div>
          <div className="px-6 pb-6 relative flex flex-col items-center mt-[-3rem]">
            <div className="w-24 h-24 bg-white rounded-full p-1.5 shadow-sm border border-slate-100 mb-3 overflow-hidden flex items-center justify-center">
              {user?.profilePhoto ? (
                <img src={user.profilePhoto} alt="Profile" className="w-full h-full rounded-full object-cover" />
              ) : (
                <div className="w-full h-full bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center text-4xl font-bold">
                  {user?.name?.charAt(0) || 'S'}
                </div>
              )}
            </div>
            
            <h4 className="font-bold text-slate-900 text-xl tracking-tight text-center">{user?.name}</h4>
            <p className="text-sm text-indigo-600 font-semibold mt-0.5 uppercase tracking-wide text-center">{user?.rollNumber || 'No Roll No'}</p>
            
            <Link to="/settings" className="mt-4 mb-2 text-sm font-semibold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 border border-indigo-100 px-6 py-2 rounded-xl transition-colors">
              Edit Profile
            </Link>

            <Link to="/student/guests" className="mb-6 text-sm font-semibold text-fuchsia-600 bg-fuchsia-50 hover:bg-fuchsia-100 border border-fuchsia-100 px-6 py-2 rounded-xl transition-colors flex items-center gap-2">
              <Key className="w-4 h-4" />
              Guest Passes
            </Link>
            
            <div className="w-full space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <p className="text-sm text-slate-500">Department</p>
                <p className="text-sm text-slate-900 font-medium text-right">{user?.department || '-'}</p>
              </div>
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <p className="text-sm text-slate-500">Year</p>
                <p className="text-sm text-slate-900 font-medium text-right">{user?.year || '-'}</p>
              </div>
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <p className="text-sm text-slate-500">Hostel</p>
                <p className="text-sm text-slate-900 font-medium text-right">{user?.hostel || '-'}</p>
              </div>
              <div className="flex items-center justify-between pt-1">
                <p className="text-sm text-slate-500">Phone</p>
                <p className="text-sm text-slate-900 font-medium text-right">{user?.phone || '-'}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
};

export default StudentDashboard;
