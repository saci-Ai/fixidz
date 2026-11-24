// ProtectedRoute.jsx
// Only lets logged-in users WITH a shop see the pages inside it.
// Not logged in → Login page. Logged in but no shop yet → Sign up page (shop step).

import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

function ProtectedRoute({ children }) {
  const { user, shop, loading } = useAuth();

  // Still checking who is logged in
  if (loading) {
    return <div className="p-8 text-muted">Loading...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!shop) {
    return <Navigate to="/signup" replace />;
  }

  return children;
}

export default ProtectedRoute;
