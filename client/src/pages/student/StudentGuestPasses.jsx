import { useState, useEffect } from 'react';
import axios from 'axios';
import { Key, Plus, Send } from 'lucide-react';
import { format } from 'date-fns';

const StudentGuestPasses = () => {
  const [passes, setPasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    guestName: '',
    guestPhone: '',
    relation: '',
    visitDate: ''
  });

  const fetchPasses = async () => {
    try {
      const config = { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } };
      const res = await axios.get('http://localhost:5001/api/guest-passes/my-passes', config);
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const config = { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } };
      await axios.post('http://localhost:5001/api/guest-passes', formData, config);
      setShowForm(false);
      setFormData({ guestName: '', guestPhone: '', relation: '', visitDate: '' });
      fetchPasses();
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-indigo-100 text-indigo-600 rounded-2xl flex items-center justify-center">
            <Key className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">My Guest Passes</h1>
            <p className="text-sm text-slate-500">Manage visitors and campus entry passes.</p>
          </div>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors">
          <Plus className="w-4 h-4" /> New Guest Pass
        </button>
      </div>

      {showForm && (
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-indigo-100">
          <h2 className="text-lg font-bold mb-4">Request Guest Pass</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Guest Name</label>
                <input required type="text" value={formData.guestName} onChange={(e) => setFormData({...formData, guestName: e.target.value})} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Guest Phone Number</label>
                <input required type="tel" value={formData.guestPhone} onChange={(e) => setFormData({...formData, guestPhone: e.target.value})} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg" />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-semibold text-slate-700 mb-1">Relation to Student</label>
                <input required type="text" value={formData.relation} onChange={(e) => setFormData({...formData, relation: e.target.value})} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg" placeholder="e.g., Parent, Sibling, Friend" />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-semibold text-slate-700 mb-1">Date of Visit</label>
                <input required type="date" value={formData.visitDate} onChange={(e) => setFormData({...formData, visitDate: e.target.value})} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg" />
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-4">
              <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 text-slate-600 font-semibold hover:bg-slate-100 rounded-lg">Cancel</button>
              <button type="submit" className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-2 rounded-lg font-bold hover:bg-indigo-700"><Send className="w-4 h-4" /> Submit Request</button>
            </div>
          </form>
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-4">
        {loading ? (
          <div className="col-span-2 text-center text-slate-500 py-10">Loading your passes...</div>
        ) : passes.length === 0 ? (
          <div className="col-span-2 text-center text-slate-500 py-10 bg-white border border-slate-200 rounded-2xl">No guest passes requested yet.</div>
        ) : passes.map((pass) => (
          <div key={pass._id} className="bg-white border border-slate-200 rounded-2xl p-5 relative overflow-hidden group">
            <div className="flex justify-between items-start mb-3">
              <h3 className="font-bold text-lg text-slate-900">{pass.guestName} <span className="text-sm font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md ml-1">{pass.relation}</span></h3>
              <span className={`px-2.5 py-1 text-xs font-bold rounded-full capitalize
                ${pass.status === 'approved' ? 'bg-emerald-100 text-emerald-700' : 
                  pass.status === 'rejected' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'}`}>
                {pass.status}
              </span>
            </div>
            <p className="text-sm text-slate-500 mb-1">Phone: {pass.guestPhone}</p>
            <p className="text-sm font-semibold text-slate-700 mb-4">Visit Date: {format(new Date(pass.visitDate), 'MMM dd, yyyy')}</p>
            
            {pass.status === 'approved' && pass.qrData && (
              <div className="mt-4 pt-4 border-t border-slate-100 flex flex-col items-center">
                <img src={pass.qrData} alt="QR Code" className="w-32 h-32 rounded-lg border border-slate-200 p-2" />
                <p className="text-xs text-slate-500 mt-2 font-mono bg-slate-100 px-2 py-1 rounded">Code: {pass.passCode}</p>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default StudentGuestPasses;
