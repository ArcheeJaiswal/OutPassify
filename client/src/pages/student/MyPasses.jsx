import { useState, useEffect } from 'react';
import axios from 'axios';
import { format } from 'date-fns';
import clsx from 'clsx';
import { Trash2, History } from 'lucide-react';

const MyPasses = () => {
  const [passes, setPasses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPasses = async () => {
      try {
        const config = { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } };
        const { data } = await axios.get('http://localhost:5001/api/outpass/my-requests', config);
        setPasses(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchPasses();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this pending request?')) return;
    try {
      const config = { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } };
      await axios.delete(`http://localhost:5001/api/outpass/${id}`, config);
      setPasses(passes.filter(pass => pass._id !== id));
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to delete request');
    }
  };

  const getStatusBadge = (status) => {
    const styles = {
      pending: 'bg-amber-100 text-amber-800 border-amber-200',
      approved: 'bg-emerald-100 text-emerald-800 border-emerald-200',
      rejected: 'bg-red-100 text-red-800 border-red-200',
      completed: 'bg-slate-100 text-slate-800 border-slate-200'
    };
    return <span className={clsx("px-2.5 py-1 text-xs font-semibold rounded-full border capitalize inline-block", styles[status])}>{status}</span>;
  };

  if (loading) return <div className="flex items-center justify-center h-64 text-slate-500">Loading history...</div>;

  return (
    <div className="max-w-7xl mx-auto space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <History className="w-6 h-6 text-indigo-500" />
            My Outpass History
          </h1>
          <p className="text-sm text-slate-500 mt-1">View the status of all your past and pending requests.</p>
        </div>
      </div>
      
      <div className="bg-white shadow-sm border border-slate-200 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Date & Time</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Destination</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Gate Status</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider max-w-xs">Remarks</th>
                <th className="px-6 py-4 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-slate-100">
              {passes.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-6 py-16 text-center">
                    <div className="text-slate-400 mb-2">📭</div>
                    <div className="text-slate-500 font-medium">No pass requests found.</div>
                  </td>
                </tr>
              ) : (
                passes.map((pass) => (
                  <tr key={pass._id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-semibold text-slate-900">{format(new Date(pass.date), 'MMM dd, yyyy')}</div>
                      {pass.passType === 'out_of_station' && pass.returnDate ? (
                        <div className="text-sm text-slate-500 font-medium mt-0.5">{pass.markedOutAt ? format(new Date(pass.markedOutAt), 'HH:mm') : pass.leaveTime} &rarr; {pass.markedInAt ? format(new Date(pass.markedInAt), 'HH:mm (MMM dd)') : format(new Date(pass.returnDate), 'MMM dd')}</div>
                      ) : (
                        <div className="text-sm text-slate-500 font-medium mt-0.5">{pass.markedOutAt ? format(new Date(pass.markedOutAt), 'HH:mm') : pass.leaveTime} - {pass.markedInAt ? format(new Date(pass.markedInAt), 'HH:mm') : pass.returnTime}</div>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm font-semibold text-slate-900">{pass.destination}</div>
                      <div className="text-sm text-slate-500 truncate max-w-[200px] mt-0.5" title={pass.reason}>{pass.reason}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusBadge(pass.status)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={clsx("text-sm font-bold tracking-wide", 
                        pass.outStatus === 'outside' ? 'text-amber-600' : 'text-slate-400'
                      )}>
                        {pass.outStatus.replace('_', ' ').toUpperCase()}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600 max-w-xs truncate" title={pass.adminRemark}>
                      {pass.adminRemark || <span className="text-slate-300 italic">None</span>}
                    </td>
                    <td className="px-6 py-4 text-right whitespace-nowrap text-sm font-medium">
                      {pass.status === 'pending' ? (
                        <button 
                          onClick={() => handleDelete(pass._id)}
                          className="text-red-500 hover:text-red-700 p-2 rounded-xl hover:bg-red-50 transition-colors border border-transparent hover:border-red-100"
                          title="Delete Request"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      ) : (
                         <span className="text-slate-300">-</span>
                      )}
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

export default MyPasses;
