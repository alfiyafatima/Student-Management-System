import { useSelector } from 'react-redux';
import { Navigate } from 'react-router-dom';

/**
 * Wraps a route to require authentication, and optionally a specific role.
 * Usage: <ProtectedRoute allowedRoles={['ADMIN']}><AdminPage /></ProtectedRoute>
 */
export default function ProtectedRoute({ children, allowedRoles }) {
  const { user, initialCheckDone } = useSelector((state) => state.auth);

  // Wait for the initial fetchMe() call to resolve before deciding anything —
  // otherwise a logged-in user gets bounced to /login on every page refresh.
  if (!initialCheckDone) {
    return (
      <div className="flex h-screen items-center justify-center text-muted">
        Loading…
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
}
