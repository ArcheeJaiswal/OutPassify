import { useState, useContext, useEffect } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Save, UserCircle, Upload } from 'lucide-react';

const Settings = () => {
  const { user, updateProfile } = useContext(AuthContext);
  
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    emergencyContact: '',
    hostel: '',
    profilePhoto: '',
  });
  
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        phone: user.phone || '',
        emergencyContact: user.emergencyContact || '',
        hostel: user.hostel || '',
        profilePhoto: user.profilePhoto || '',
      });
    }
  }, [user]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handlePhotoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({ ...formData, profilePhoto: reader.result });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    setError('');
    try {
      await updateProfile(formData);
      setMessage('Profile updated successfully!');
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
          <UserCircle className="w-7 h-7 text-indigo-500" />
          Account Settings
        </h1>
        <p className="text-sm text-slate-500 mt-1">Manage your personal information and contact details.</p>
      </div>

      <div className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-slate-200">
        <h2 className="text-lg font-bold text-slate-900 mb-6 uppercase tracking-wider text-sm border-b border-slate-100 pb-4">Profile Information</h2>
        
        {message && <div className="mb-6 bg-emerald-50 border border-emerald-100 text-emerald-700 p-4 rounded-xl text-sm font-medium">{message}</div>}
        {error && <div className="mb-6 bg-red-50 border border-red-100 text-red-600 p-4 rounded-xl text-sm font-medium">{error}</div>}

        <div className="flex items-center gap-6 mb-8">
          <div className="relative">
            {formData.profilePhoto || user?.profilePhoto ? (
              <img src={formData.profilePhoto || user.profilePhoto} alt="Profile" className="w-24 h-24 rounded-full object-cover border-4 border-white shadow-md bg-slate-50" />
            ) : (
              <div className="w-24 h-24 rounded-full bg-slate-100 flex items-center justify-center border-4 border-white shadow-md">
                <UserCircle className="w-12 h-12 text-slate-400" />
              </div>
            )}
            <label className="absolute bottom-0 right-0 bg-indigo-600 text-white p-1.5 rounded-full cursor-pointer hover:bg-indigo-700 shadow-sm transition-colors border-2 border-white">
              <Upload className="w-4 h-4" />
              <input type="file" accept="image/*" className="hidden" onChange={handlePhotoUpload} />
            </label>
          </div>
          <div>
            <h3 className="font-bold text-slate-900">Profile Photo</h3>
            <p className="text-sm text-slate-500">Upload a new avatar (JPG, PNG)</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="max-w-2xl">
            <label className="block text-sm font-semibold text-slate-700 mb-2">Full Name</label>
            <input type="text" name="name" value={formData.name} onChange={handleChange} className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all shadow-sm" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Phone Number</label>
              <input type="tel" name="phone" value={formData.phone} onChange={handleChange} className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all shadow-sm" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Emergency Contact</label>
              <input type="tel" name="emergencyContact" value={formData.emergencyContact} onChange={handleChange} className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all shadow-sm" />
            </div>
          </div>

          {user?.role === 'student' && (
            <div className="max-w-2xl">
              <label className="block text-sm font-semibold text-slate-700 mb-2">Hostel Name & Room Number</label>
              <input type="text" name="hostel" value={formData.hostel} onChange={handleChange} className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all shadow-sm" />
            </div>
          )}

          <div className="flex justify-start pt-6 border-t border-slate-100">
            <button type="submit" disabled={loading} className="flex items-center justify-center gap-2 px-8 py-3 bg-indigo-600 text-white font-semibold rounded-xl shadow-sm hover:shadow hover:-translate-y-0.5 hover:bg-indigo-700 disabled:opacity-50 disabled:transform-none disabled:shadow-none transition-all">
              <Save className="w-4 h-4" />
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Settings;
