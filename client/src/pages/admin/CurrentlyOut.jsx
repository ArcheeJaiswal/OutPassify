import { useState, useEffect } from 'react';
import axios from 'axios';
import { format } from 'date-fns';
import { Users, MapPin } from 'lucide-react';

const CurrentlyOut = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const config = { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } };
        const { data } = await axios.get('http://localhost:5001/api/admin/currently-out', config);
        setStudents(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchStudents();
  }, []);

  if (loading) return <div className="flex items-center justify-center h-64 text-slate-500">Loading currently out students...</div>;

  return (
    <div className="max-w-7xl mx-auto animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-100 text-indigo-600 p-2.5 rounded-xl">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Currently Outside</h1>
            <p className="text-sm text-slate-500 mt-1">Monitor students who have left campus and are yet to return.</p>
          </div>
        </div>
        <div className="bg-white border border-slate-200 shadow-sm px-4 py-2 rounded-xl flex items-center gap-2 font-bold text-slate-700">
          <span className="w-2.5 h-2.5 bg-indigo-500 rounded-full animate-pulse"></span>
          {students.length} Outside
        </div>
      </div>
      
      <div className="bg-white shadow-sm border border-slate-200 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Student</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Destination</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Expected Return</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Contact</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-slate-100">
              {students.length === 0 ? (
                <tr>
                  <td colSpan="4" className="px-6 py-16 text-center">
                    <div className="text-slate-400 mb-2 text-3xl">🏫</div>
                    <div className="text-slate-500 font-medium">Everyone is inside the campus.</div>
                  </td>
                </tr>
              ) : (
                students.map((pass) => (
                  <tr key={pass._id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="font-bold text-slate-900">{pass.student.name}</div>
                      <div className="text-sm text-indigo-600 font-semibold">{pass.student.rollNumber}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                        <MapPin className="w-4 h-4 text-slate-400" />
                        {pass.destination}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-bold text-red-600">{pass.returnTime}</div>
                      <div className="text-xs font-semibold text-slate-500 mt-0.5">
                        {pass.passType === 'out_of_station' && pass.returnDate 
                           ? format(new Date(pass.returnDate), 'MMM dd, yyyy') 
                           : format(new Date(pass.date), 'MMM dd, yyyy')}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-700">
                      {pass.student.phone}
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

export default CurrentlyOut;
