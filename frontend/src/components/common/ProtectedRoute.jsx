import { Navigate, useLocation } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';

// Renders children only for signed-in users (and only admins if adminOnly).
// Others are sent to the sign-in page and returned here afterwards.
function ProtectedRoute({ children, adminOnly = false }) {
  const { user, isAdmin, checking } = useAuth();
  const location = useLocation();

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-500 dark:text-gray-400">
        Loading…
      </div>
    );
  }

  if (!user || (adminOnly && !isAdmin)) {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  }

  return children;
}

export default ProtectedRoute;
