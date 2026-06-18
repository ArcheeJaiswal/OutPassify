import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { LogOut, Home, FileText, QrCode, Clock, Shield, Users, LayoutDashboard, Settings as SettingsIcon, Bell } from 'lucide-react';
import clsx from 'clsx';

const Layout = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = {
    student: [
      { name: 'Dashboard', path: '/student', icon: Home },
      { name: 'Request Pass', path: '/student/request', icon: FileText },
      { name: 'My Passes', path: '/student/passes', icon: Clock },
      { name: 'Active Pass', path: '/student/active', icon: QrCode },
    ],
    admin: [
      { name: 'Dashboard', path: '/admin', icon: LayoutDashboard },
      { name: 'Pending Requests', path: '/admin/pending', icon: Clock },
      { name: 'Currently Out', path: '/admin/out', icon: Users },
      { name: 'Movement History', path: '/admin/history', icon: FileText },
    ],
    guard: [
      { name: 'Dashboard', path: '/guard', icon: Shield },
      { name: 'QR Scanner', path: '/guard/scan', icon: QrCode },
      { name: 'Recent Logs', path: '/guard/logs', icon: Clock },
    ]
  };

  const links = user ? navItems[user.role] : [];

  return (
    <div className="min-h-screen bg-slate-50 flex font-sans text-slate-900">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 text-slate-300 hidden md:flex flex-col shadow-xl z-20">
        <div className="p-6 border-b border-slate-800 flex items-center gap-3">
          <div className="bg-indigo-500 p-2 rounded-lg text-white">
            <Shield className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold text-white tracking-wide">OutPassify</h1>
        </div>
        
        <nav className="flex-1 px-3 py-6 space-y-1">
          {links.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={clsx(
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 relative",
                  isActive
                    ? "bg-indigo-500/10 text-indigo-400"
                    : "hover:bg-slate-800 hover:text-white"
                )}
              >
                {isActive && <div className="absolute left-0 w-1 h-8 bg-indigo-500 rounded-r-full" />}
                <item.icon className="w-5 h-5" />
                {item.name}
              </Link>
            );
          })}
          
          <div className="pt-6 mt-6 border-t border-slate-800">
            <p className="px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Preferences</p>
            <Link
              to="/settings"
              className={clsx(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 relative",
                location.pathname === '/settings'
                  ? "bg-indigo-500/10 text-indigo-400"
                  : "hover:bg-slate-800 hover:text-white"
              )}
            >
              {location.pathname === '/settings' && <div className="absolute left-0 w-1 h-8 bg-indigo-500 rounded-r-full" />}
              <SettingsIcon className="w-5 h-5" />
              Settings
            </Link>
          </div>
        </nav>

        <div className="p-4 border-t border-slate-800 bg-slate-900/50">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-indigo-400 font-bold border border-slate-700 shrink-0">
              {user?.name?.charAt(0) || 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">{user?.name}</p>
              <p className="text-xs text-slate-400 capitalize truncate">{user?.role}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center justify-center gap-2 w-full px-4 py-2 text-sm font-medium text-red-400 bg-red-400/10 hover:bg-red-400/20 rounded-lg transition-colors border border-red-400/20"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Header (Desktop & Mobile) */}
        <header className="bg-white border-b border-slate-200 h-16 flex items-center justify-between px-4 sm:px-6 lg:px-8 z-10 shrink-0 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="md:hidden flex items-center gap-2">
               <div className="bg-indigo-500 p-1.5 rounded-md text-white">
                 <Shield className="w-5 h-5" />
               </div>
               <span className="font-bold text-slate-900">OutPassify</span>
            </div>
            
            <div className="hidden md:block">
              <h2 className="text-lg font-semibold text-slate-800">
                {location.pathname.includes('/student') && 'Student Portal'}
                {location.pathname.includes('/admin') && 'Admin Portal'}
                {location.pathname.includes('/guard') && 'Security Portal'}
                {location.pathname === '/settings' && 'Account Settings'}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              System Online
            </span>
            <button className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors relative">
              <Bell className="w-5 h-5" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
            </button>
            <div className="md:hidden">
              <button onClick={handleLogout} className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-full transition-colors">
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-auto p-4 sm:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto">
            <Outlet />
          </div>
        </div>
      </main>
    </div>
  );
};

export default Layout;
