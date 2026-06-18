import { Link } from 'react-router-dom';
import { Shield, Clock, QrCode, ArrowRight } from 'lucide-react';

const Landing = () => {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <nav className="p-6 flex justify-between items-center max-w-7xl mx-auto w-full">
        <div className="flex items-center gap-2 text-indigo-600">
          <Shield className="w-8 h-8" />
          <span className="text-2xl font-bold">CampusGate</span>
        </div>
        <div className="gap-4 flex">
          <Link to="/login" className="px-5 py-2.5 text-gray-700 font-medium hover:text-indigo-600 transition-colors">
            Login
          </Link>
          <Link to="/register" className="px-5 py-2.5 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 transition-colors shadow-sm">
            Sign Up
          </Link>
        </div>
      </nav>

      <main className="flex-1 flex flex-col items-center justify-center text-center px-4">
        <div className="max-w-3xl">
          <h1 className="text-5xl md:text-6xl font-extrabold text-gray-900 tracking-tight mb-8">
            Smart Outpass & <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600">Gate Movement System</span>
          </h1>
          <p className="text-xl text-gray-600 mb-10 max-w-2xl mx-auto leading-relaxed">
            Digitize campus exit passes. Quick approvals, secure QR verification, and real-time movement tracking for modern educational institutions.
          </p>
          <Link to="/register" className="inline-flex items-center gap-2 px-8 py-4 bg-indigo-600 text-white font-bold rounded-full hover:bg-indigo-700 transition-all shadow-lg hover:shadow-xl hover:-translate-y-1">
            Get Started
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>

        <div className="mt-24 grid md:grid-cols-3 gap-8 max-w-5xl w-full">
          {[
            { icon: Clock, title: 'Instant Approvals', desc: 'Students can request passes instantly, and admins can approve them with a single click.' },
            { icon: QrCode, title: 'QR Code Security', desc: 'Time-bound dynamic QR codes ensure that passes cannot be forged or reused.' },
            { icon: Shield, title: 'Role-Based Access', desc: 'Dedicated dashboards for Students, Admins, and Guards to streamline the entire process.' },
          ].map((feature, idx) => (
            <div key={idx} className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 text-left hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-indigo-100 text-indigo-600 rounded-xl flex items-center justify-center mb-6">
                <feature.icon className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">{feature.title}</h3>
              <p className="text-gray-600 leading-relaxed">{feature.desc}</p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
};

export default Landing;
