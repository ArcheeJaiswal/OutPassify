import { useState, useContext } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { FileText, ArrowLeft, Send } from 'lucide-react';

const RequestPass = () => {
  const { user } = useContext(AuthContext);
  const [formData, setFormData] = useState({
    date: '', passType: 'local', returnDate: '', leaveTime: '', returnTime: '', destination: '', reason: '', 
    emergencyContact: user?.emergencyContact || '', 
    additionalEmergencyContact: '', 
    hostel: user?.hostel || ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const config = { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } };
      await axios.post('http://localhost:5001/api/outpass/request', formData, config);
      navigate('/student/passes');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit request');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center gap-4">
        <Link to="/student" className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-colors">
          <ArrowLeft className="w-6 h-6" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <FileText className="w-6 h-6 text-indigo-500" />
            Request Outpass
          </h1>
          <p className="text-sm text-slate-500 mt-1">Fill out the details below to request permission to leave campus.</p>
        </div>
      </div>
      
      <div className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-slate-200">
        <form onSubmit={handleSubmit} className="space-y-6">
          {error && <div className="bg-red-50 border border-red-100 text-red-600 p-4 rounded-xl text-sm font-medium flex items-center gap-2">{error}</div>}

          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 bg-slate-100 p-1.5 rounded-xl">
            <button 
              type="button" 
              onClick={() => setFormData({...formData, passType: 'local', returnDate: ''})}
              className={`py-2 text-xs md:text-sm font-bold rounded-lg transition-all ${formData.passType === 'local' ? 'bg-white shadow-sm text-indigo-700' : 'text-slate-500 hover:text-slate-700'}`}
            >
              Local Pass
            </button>
            <button 
              type="button" 
              onClick={() => setFormData({...formData, passType: 'home_leave'})}
              className={`py-2 text-xs md:text-sm font-bold rounded-lg transition-all ${formData.passType === 'home_leave' ? 'bg-white shadow-sm text-indigo-700' : 'text-slate-500 hover:text-slate-700'}`}
            >
              Home Leave
            </button>
            <button 
              type="button" 
              onClick={() => setFormData({...formData, passType: 'out_of_station'})}
              className={`py-2 text-xs md:text-sm font-bold rounded-lg transition-all ${formData.passType === 'out_of_station' ? 'bg-white shadow-sm text-indigo-700' : 'text-slate-500 hover:text-slate-700'}`}
            >
              Out of Station
            </button>
            <button 
              type="button" 
              onClick={() => setFormData({...formData, passType: 'emergency', returnDate: ''})}
              className={`py-2 text-xs md:text-sm font-bold rounded-lg transition-all ${formData.passType === 'emergency' ? 'bg-red-500 shadow-sm text-white' : 'text-red-400 hover:text-red-600'}`}
            >
              Emergency
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Date of Departure</label>
              <input type="date" required value={formData.date} onChange={(e) => setFormData({...formData, date: e.target.value})} className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all shadow-sm" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Destination</label>
              <input type="text" required placeholder="Where are you going?" value={formData.destination} onChange={(e) => setFormData({...formData, destination: e.target.value})} className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all shadow-sm" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Leave Time</label>
              <input type="time" required value={formData.leaveTime} onChange={(e) => setFormData({...formData, leaveTime: e.target.value})} className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all shadow-sm" />
            </div>
            
            {['out_of_station', 'home_leave'].includes(formData.passType) ? (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Return Date</label>
                  <input type="date" required value={formData.returnDate} onChange={(e) => setFormData({...formData, returnDate: e.target.value})} className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all shadow-sm" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Return Time (Optional)</label>
                  <input type="time" value={formData.returnTime} onChange={(e) => setFormData({...formData, returnTime: e.target.value})} className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all shadow-sm" />
                </div>
              </div>
            ) : (
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Expected Return Time (Optional)</label>
                <input type="time" value={formData.returnTime} onChange={(e) => setFormData({...formData, returnTime: e.target.value})} className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all shadow-sm" />
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Reason for leaving</label>
            <textarea required rows={3} placeholder="Provide a brief and clear reason..." value={formData.reason} onChange={(e) => setFormData({...formData, reason: e.target.value})} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all shadow-sm resize-none" />
          </div>

          <div className="pt-4 border-t border-slate-100">
            <h3 className="text-sm font-bold text-slate-900 mb-4 uppercase tracking-wider">Contact Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Primary Emergency Contact</label>
                <input type="tel" required placeholder="Phone number" value={formData.emergencyContact} onChange={(e) => setFormData({...formData, emergencyContact: e.target.value})} className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all shadow-sm" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Secondary Contact (Optional)</label>
                <input type="tel" placeholder="Alternative number" value={formData.additionalEmergencyContact} onChange={(e) => setFormData({...formData, additionalEmergencyContact: e.target.value})} className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all shadow-sm" />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-semibold text-slate-700 mb-2">Hostel Name & Room</label>
                <input type="text" required placeholder="e.g., Boys Hostel A, Room 102" value={formData.hostel} onChange={(e) => setFormData({...formData, hostel: e.target.value})} className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all shadow-sm" />
              </div>
            </div>
          </div>

          <div className="pt-6">
            <button type="submit" disabled={loading} className="w-full md:w-auto flex items-center justify-center gap-2 py-3 px-8 bg-indigo-600 text-white font-semibold rounded-xl shadow-sm hover:shadow hover:-translate-y-0.5 hover:bg-indigo-700 disabled:opacity-50 disabled:transform-none disabled:shadow-none transition-all ml-auto">
              {loading ? 'Submitting...' : (
                <>
                  Submit Request
                  <Send className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RequestPass;
