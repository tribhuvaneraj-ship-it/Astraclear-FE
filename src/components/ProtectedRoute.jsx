import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { user, isLoading } = useAuth();

  // While checking localStorage token, show a loading spinner
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center space-bg">
        <div className="w-12 h-12 border-4 border-neon-blue border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  // If not logged in, redirect to landing page
  if (!user) {
    return <Navigate to="/" />;
  }

  // If route is admin only, check user role
  if (adminOnly && user.role !== 'admin') {
    return <Navigate to="/dashboard" />;
  }

  // If all good, render the child component (e.g., Dashboard)
  return children;
};

export default ProtectedRoute;