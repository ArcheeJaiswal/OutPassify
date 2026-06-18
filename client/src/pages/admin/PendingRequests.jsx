import { useState, useEffect } from 'react';
import axios from 'axios';
import { format } from 'date-fns';
import { Check, X, CalendarClock, AlertCircle } from 'lucide-react';
import clsx from 'clsx';

const PendingRequests = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [remark, setRemark] = useState('');
  const [selectedId, setSelectedId] = useState(null);

  const fetchRequests = async () => {
    try {
      const config = { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } };
      const { data } = await axios.get('http://localhost:5001/api/admin/requests/pending', config);
      setRequests(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleAction = async (id, action) => {
    try {
      const config = { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } };
      await axios.patch(`http://localhost:5001/api/admin/requests/${id}/${action}`, { adminRemark: remark }, config);
      setRemark('');
      setSelectedId(null);
      fetchRequests();
    } catch (error) {
      console.error(error);
      alert('Action failed');
    }
  };

  const groupRequests = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const dayAfter = new Date(today);
    dayAfter.setDate(dayAfter.getDate() + 2);

    const grouped = { today: [], tomorrow: [], future: [], past: [] };

    requests.forEach(req => {
      const d = new Date(req.date);
      d.setHours(0, 0, 0, 0);
      if (d < today) grouped.past.push(req);
      else if (d.getTime() === today.getTime()) grouped.today.push(req);
      else if (d.getTime() === tomorrow.getTime()) grouped.tomorrow.push(req);
      else grouped.future.push(req);
    });

    return grouped;
  };

  if (loading) return <div className="flex items-center justify-center h-64 text-slate-500">Loading requests...</div>;

  const grouped = groupRequests();

  const RequestCard = ({ req }) => (
    <div className={clsx("p-6 rounded-2xl shadow-sm border hover:shadow-md transition-shadow flex flex-col xl:flex-row justify-between gap-6 relative overflow-hidden", req.passType === 'emergency' ? 'bg-red-50 border-red-200' : 'bg-white border-slate-200')}>
      {req.passType === 'out_of_station' && (
        <div className="absolute top-0 right-0 bg-indigo-500 text-white text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-bl-xl shadow-sm">
          Out of Station
        </div>
      )}
      {req.passType === 'emergency' && (
        <div className="absolute top-0 right-0 bg-red-600 text-white text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-bl-xl shadow-sm flex items-center gap-1">
          <AlertCircle className="w-3 h-3" /> Emergency
        </div>
      )}
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6 flex-1 pt-2">
        <div>
          <p className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-1">Student</p>
          <p className="font-bold text-slate-900 text-lg leading-tight">{req.student.name}</p>
          <p className="text-sm font-semibold text-indigo-600 mt-1">{req.student.rollNumber}</p>
          <p className="text-xs font-medium text-slate-500 mt-0.5">{req.hostel}</p>
        </div>
        <div>
          <p className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-1">Date & Time</p>
          <p className="font-bold text-slate-900">{format(new Date(req.date), 'MMM dd, yyyy')}</p>
          <p className="text-sm font-medium text-slate-500 mt-1">
            {req.leaveTime} {req.passType === 'out_of_station' && req.returnDate ? ` → ${format(new Date(req.returnDate), 'MMM dd')}` : `- ${req.returnTime}`}
          </p>
        </div>
        <div className="col-span-2">
          <p className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-1">Destination & Reason</p>
          <p className="font-bold text-slate-900">{req.destination}</p>
          <p className="text-sm text-slate-600 mt-1 line-clamp-2" title={req.reason}>{req.reason}</p>
        </div>
      </div>

      <div className="flex flex-col justify-end min-w-[240px] border-t xl:border-t-0 xl:border-l border-slate-100 pt-4 xl:pt-0 xl:pl-6">
        {selectedId === req._id ? (
          <div className="animate-in fade-in zoom-in-95 duration-200">
            <input 
              type="text" 
              placeholder="Add remark (optional)..." 
              value={remark} 
              onChange={(e) => setRemark(e.target.value)}
              className="px-4 py-2.5 bg-slate-50 border border-slate-200 text-slate-900 rounded-xl text-sm w-full mb-3 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all shadow-sm"
            />
            <div className="flex gap-2">
              <button onClick={() => handleAction(req._id, 'approve')} className="flex-1 bg-emerald-600 text-white py-2.5 rounded-xl text-sm font-bold shadow-sm hover:shadow hover:-translate-y-0.5 hover:bg-emerald-700 transition-all flex items-center justify-center gap-1">
                <Check className="w-4 h-4" /> Approve
              </button>
              <button onClick={() => handleAction(req._id, 'reject')} className="flex-1 bg-red-600 text-white py-2.5 rounded-xl text-sm font-bold shadow-sm hover:shadow hover:-translate-y-0.5 hover:bg-red-700 transition-all flex items-center justify-center gap-1">
                <X className="w-4 h-4" /> Reject
              </button>
            </div>
            <button onClick={() => setSelectedId(null)} className="w-full text-xs font-bold text-slate-400 hover:text-slate-600 mt-3 py-1 uppercase tracking-wider">Cancel</button>
          </div>
        ) : (
          <button onClick={() => setSelectedId(req._id)} className="w-full h-full min-h-[44px] bg-indigo-50 text-indigo-700 rounded-xl text-sm font-bold shadow-sm hover:shadow hover:-translate-y-0.5 hover:bg-indigo-600 hover:text-white transition-all border border-indigo-100 hover:border-indigo-600 flex items-center justify-center">
            Review Request
          </button>
        )}
      </div>
    </div>
  );

  const Section = ({ title, items, colorClass }) => {
    if (items.length === 0) return null;
    return (
      <div className="mb-10 animate-in fade-in duration-500">
        <div className="flex items-center gap-3 mb-6 border-b border-slate-200 pb-2">
          <h2 className={clsx("text-lg font-bold uppercase tracking-wider", colorClass)}>{title}</h2>
          <span className="bg-slate-100 text-slate-600 text-xs font-bold px-2.5 py-1 rounded-full">{items.length}</span>
        </div>
        <div className="space-y-4">
          {items.map(req => <RequestCard key={req._id} req={req} />)}
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex items-center gap-3 mb-8">
        <div className="bg-amber-100 text-amber-600 p-2 rounded-xl">
          <CalendarClock className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Pending Approvals</h1>
          <p className="text-sm text-slate-500 mt-1">Review and action student outpass requests.</p>
        </div>
      </div>
      
      {requests.length === 0 ? (
        <div className="bg-white p-12 text-center rounded-3xl border border-slate-200 shadow-sm animate-in fade-in duration-500">
          <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 border border-slate-100">
             <AlertCircle className="w-8 h-8 text-slate-400" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 mb-1">All caught up!</h3>
          <p className="text-slate-500">There are no pending outpass requests to review right now.</p>
        </div>
      ) : (
        <>
          <Section title="Departing Today" items={grouped.today} colorClass="text-amber-600" />
          <Section title="Departing Tomorrow" items={grouped.tomorrow} colorClass="text-indigo-600" />
          <Section title="Future Departures" items={grouped.future} colorClass="text-emerald-600" />
          <Section title="Past Departures (Overdue)" items={grouped.past} colorClass="text-red-600" />
        </>
      )}
    </div>
  );
};

export default PendingRequests;
