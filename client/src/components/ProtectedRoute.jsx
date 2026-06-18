import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Navigate, Outlet } from 'react-router-dom';

// ==========================================
// Protected Route Wrapper
// Prevents unauthorized users from accessing specific portal pages (Student/Admin/Guard)
// ==========================================

export const ProtectedRoute = ({ allowedRoles }) => {
  const { user, loading } = useContext(AuthContext);

  if (loading) return <div className="flex h-screen items-center justify-center">Loading...</div>;

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // If not allowed, redirect to their specific dashboard based on role
    if (user.role === 'admin') return <Navigate to="/admin" replace />;
    if (user.role === 'guard') return <Navigate to="/guard" replace />;
    return <Navigate to="/student" replace />;
  }

  return <Outlet />;
};
