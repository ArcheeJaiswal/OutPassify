import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import Layout from './components/Layout';

// Public Pages
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import Settings from './pages/Settings';

// Student Pages
import StudentDashboard from './pages/student/StudentDashboard';
import RequestPass from './pages/student/RequestPass';
import MyPasses from './pages/student/MyPasses';
import ActivePass from './pages/student/ActivePass';
import StudentGuestPasses from './pages/student/StudentGuestPasses';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import PendingRequests from './pages/admin/PendingRequests';
import CurrentlyOut from './pages/admin/CurrentlyOut';
import History from './pages/admin/History';
import Defaulters from './pages/admin/Defaulters';
import AdminGuestPasses from './pages/admin/AdminGuestPasses';

// Guard Pages
import GuardDashboard from './pages/guard/GuardDashboard';
import QRScanner from './pages/guard/QRScanner';
import RecentLogs from './pages/guard/RecentLogs';

import { useEffect } from 'react';

function App() {
  useEffect(() => {
    // Forcefully remove dark class that might be stuck in browser cache/localStorage
    document.documentElement.classList.remove('dark');
    localStorage.removeItem('theme'); // Clean up old theme state
  }, []);

  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Protected Routes */}
          <Route element={<Layout />}>
            {/* Common Protected Routes */}
            <Route path="/settings" element={<Settings />} />

            {/* Student Routes */}
            <Route element={<ProtectedRoute allowedRoles={['student']} />}>
              <Route path="/student" element={<StudentDashboard />} />
              <Route path="/student/request" element={<RequestPass />} />
              <Route path="/student/passes" element={<MyPasses />} />
              <Route path="/student/active" element={<ActivePass />} />
              <Route path="/student/guests" element={<StudentGuestPasses />} />
            </Route>

            {/* Admin Routes */}
            <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/admin/pending" element={<PendingRequests />} />
              <Route path="/admin/out" element={<CurrentlyOut />} />
              <Route path="/admin/history" element={<History />} />
              <Route path="/admin/defaulters" element={<Defaulters />} />
              <Route path="/admin/guests" element={<AdminGuestPasses />} />
            </Route>

            {/* Guard Routes */}
            <Route element={<ProtectedRoute allowedRoles={['guard', 'admin']} />}>
              <Route path="/guard" element={<GuardDashboard />} />
              <Route path="/guard/scan" element={<QRScanner />} />
              <Route path="/guard/logs" element={<RecentLogs />} />
            </Route>
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
