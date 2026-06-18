import { Link } from 'react-router-dom';
import { QrCode, Clock, ShieldCheck } from 'lucide-react';

const GuardDashboard = () => {
  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Security Terminal</h1>
        <p className="text-sm text-slate-500 mt-1">Manage gate entries, exits, and scan outpasses.</p>
      </div>
      
      <div className="grid md:grid-cols-2 gap-6">
        {/* Scanner Card */}
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200 hover:shadow-md transition-all relative overflow-hidden group">
          <div className="absolute top-0 right-0 -mt-6 -mr-6 w-32 h-32 bg-indigo-500 rounded-full opacity-10 blur-2xl group-hover:opacity-20 transition-opacity"></div>
          <div className="w-14 h-14 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center mb-6 border border-indigo-100 shadow-sm">
            <QrCode className="w-7 h-7" />
          </div>
          <h3 className="text-xl font-bold text-slate-900 mb-2">QR & Manual Scanner</h3>
          <p className="text-slate-500 text-sm mb-6 leading-relaxed">Scan student gate passes via QR or enter codes manually to securely mark IN/OUT.</p>
          
          <div className="flex items-center justify-between mt-auto pt-4 border-t border-slate-100">
             <ShieldCheck className="w-8 h-8 text-indigo-200" />
             <Link to="/guard/scan" className="bg-indigo-600 text-white font-bold px-6 py-2.5 rounded-xl hover:bg-indigo-700 transition-colors shadow-sm">Open Scanner</Link>
          </div>
        </div>

        {/* Logs Card */}
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200 hover:shadow-md transition-all relative overflow-hidden group">
          <div className="absolute top-0 right-0 -mt-6 -mr-6 w-32 h-32 bg-emerald-500 rounded-full opacity-10 blur-2xl group-hover:opacity-20 transition-opacity"></div>
          <div className="w-14 h-14 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center mb-6 border border-emerald-100 shadow-sm">
            <Clock className="w-7 h-7" />
          </div>
          <h3 className="text-xl font-bold text-slate-900 mb-2">Recent Logs</h3>
          <p className="text-slate-500 text-sm mb-6 leading-relaxed">View a real-time feed of recently processed passes and gate movement logs.</p>
          
          <div className="flex items-center justify-between mt-auto pt-4 border-t border-slate-100">
             <div className="text-sm font-bold text-slate-400 tracking-wider uppercase">Live Feed</div>
             <Link to="/guard/logs" className="bg-emerald-100 text-emerald-700 font-bold px-6 py-2.5 rounded-xl hover:bg-emerald-200 transition-colors">View Logs</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GuardDashboard;
