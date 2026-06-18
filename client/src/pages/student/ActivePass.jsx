import { useState, useEffect } from 'react';
import axios from 'axios';
import { format } from 'date-fns';
import { Shield, MapPin, CheckCircle2 } from 'lucide-react';
import clsx from 'clsx';

const ActivePass = () => {
  const [pass, setPass] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchActivePass = async () => {
      try {
        const config = { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } };
        const { data } = await axios.get('http://localhost:5001/api/outpass/my-active-pass', config);
        setPass(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchActivePass();
  }, []);



  if (loading) return <div className="flex items-center justify-center h-64 text-slate-500">Retrieving pass...</div>;

  if (!pass) return (
    <div className="max-w-md mx-auto text-center py-16 px-4 animate-in fade-in duration-500">
      <div className="w-20 h-20 bg-indigo-50 border border-indigo-100 rounded-full flex items-center justify-center mx-auto mb-6 text-indigo-500">
        <Shield className="w-10 h-10" />
      </div>
      <h2 className="text-2xl font-bold text-slate-900 mb-2">No Active Pass</h2>
      <p className="text-slate-500">You don't have an approved pass for today, or you have already completed your journey.</p>
    </div>
  );

  return (
    <div className="max-w-md mx-auto animate-in fade-in zoom-in-95 duration-500">
      <div className="bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden relative">
        <div className="absolute top-0 left-0 w-full h-32 bg-emerald-600"></div>
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-40 h-40 bg-emerald-500 rounded-full opacity-50 blur-2xl"></div>
        
        <div className="relative pt-8 px-6 pb-6 text-center z-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/20 backdrop-blur-md border border-white/30 rounded-full text-xs font-semibold text-white mb-6 shadow-sm uppercase tracking-wider">
            {pass.outStatus === 'outside' ? 'Return Pass' : 'Gate Pass'}
          </div>
          
          <h2 className="text-3xl font-bold mb-1 text-white">{pass.destination}</h2>
          <p className="text-emerald-100 font-medium mb-8">{format(new Date(pass.date), 'MMMM dd, yyyy')}</p>
          
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 mb-6 mx-auto inline-block relative">
             <div className="absolute -top-3 -left-3 w-6 h-6 bg-slate-100 rounded-full shadow-inner border border-slate-200"></div>
             <div className="absolute -top-3 -right-3 w-6 h-6 bg-slate-100 rounded-full shadow-inner border border-slate-200"></div>
             <div className="absolute -bottom-3 -left-3 w-6 h-6 bg-slate-100 rounded-full shadow-inner border border-slate-200"></div>
             <div className="absolute -bottom-3 -right-3 w-6 h-6 bg-slate-100 rounded-full shadow-inner border border-slate-200"></div>
            <img src={pass.qrData} alt="QR Code" className="w-48 h-48 mx-auto" />
          </div>
          
          <div className="mb-6">
            <p className="text-xs text-slate-400 uppercase tracking-widest font-bold mb-1">Pass Code</p>
            <p className="text-3xl font-mono font-bold tracking-widest text-slate-900 bg-slate-50 py-2 rounded-xl border border-slate-100">{pass.passCode}</p>
          </div>

          <div className="grid grid-cols-2 gap-4 text-left border-t border-slate-100 pt-6">
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
              <p className="text-xs text-slate-400 uppercase tracking-wider font-bold mb-1">Valid Out</p>
              <p className="font-bold text-slate-900">{pass.leaveTime}</p>
            </div>
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
              <p className="text-xs text-slate-400 uppercase tracking-wider font-bold mb-1">Valid In</p>
              <p className="font-bold text-slate-900">
                {pass.passType === 'out_of_station' && pass.returnDate 
                  ? `${format(new Date(pass.returnDate), 'MMM dd')} - ${pass.returnTime}` 
                  : pass.returnTime}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-slate-50 px-6 py-6 border-t border-slate-200 text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <span className="text-sm font-semibold text-slate-600">Current Status:</span>
            <span className={clsx(
              "px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border",
              pass.outStatus === 'outside' 
                ? 'bg-amber-100 text-amber-700 border-amber-200' 
                : 'bg-emerald-100 text-emerald-700 border-emerald-200'
            )}>
              {pass.outStatus.replace('_', ' ')}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ActivePass;
