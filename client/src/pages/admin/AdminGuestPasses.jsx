import { useState, useEffect } from 'react';
import axios from 'axios';
import { Key, CheckCircle, XCircle } from 'lucide-react';
import { format } from 'date-fns';

const AdminGuestPasses = () => {
  const [passes, setPasses] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchPasses = async () => {
    try {
      const config = { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } };
      const res = await axios.get('http://localhost:5001/api/guest-passes/pending', config);
      setPasses(res.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPasses();
  }, []);

  const handleAction = async (id, status) => {
    try {
      const config = { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } };
      await axios.patch(`http://localhost:5001/api/guest-passes/${id}/status`, { status }, config);
      fetchPasses();
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 bg-fuchsia-100 text-fuchsia-600 rounded-2xl flex items-center justify-center">
          <Key className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Guest Passes</h1>
          <p className="text-sm text-slate-500">Manage pending guest visits requested by students.</p>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-slate-500">Loading passes...</div>
        ) : passes.length === 0 ? (
          <div className="p-10 text-center">
            <h3 className="text-lg font-bold text-slate-900 mb-1">No Pending Guest Passes</h3>
            <p className="text-slate-500 text-sm">All guest requests have been processed.</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-4 p-4">
            {passes.map((pass) => (
              <div key={pass._id} className="border border-slate-200 rounded-2xl p-5 hover:shadow-md transition-all">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="font-bold text-lg text-slate-900">{pass.guestName} <span className="text-sm font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md ml-1">{pass.relation}</span></h3>
                    <p className="text-sm text-slate-500">Phone: {pass.guestPhone}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-indigo-600">Invited by: {pass.student?.name}</p>
                    <p className="text-xs text-slate-500">{pass.student?.hostel}</p>
                  </div>
                </div>
                <div className="bg-slate-50 p-3 rounded-xl mb-4 text-sm font-medium text-slate-700">
                  Date of Visit: {format(new Date(pass.visitDate), 'MMM dd, yyyy')}
                </div>
                <div className="flex gap-2">
                  <button onClick={() => handleAction(pass._id, 'approved')} className="flex-1 flex items-center justify-center gap-2 bg-emerald-600 text-white py-2 rounded-xl text-sm font-bold hover:bg-emerald-700">
                    <CheckCircle className="w-4 h-4" /> Approve
                  </button>
                  <button onClick={() => handleAction(pass._id, 'rejected')} className="flex-1 flex items-center justify-center gap-2 bg-slate-100 text-slate-700 py-2 rounded-xl text-sm font-bold hover:bg-slate-200">
                    <XCircle className="w-4 h-4" /> Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminGuestPasses;
