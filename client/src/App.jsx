// App.jsx
// All the pages of the app and their addresses (React Router).
// Login and Sign up are public; the Repairs pages need a logged-in user with a shop.

import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import AppLayout from './components/AppLayout.jsx';
import LoginPage from './pages/LoginPage.jsx';
import SignupPage from './pages/SignupPage.jsx';
import RepairsPage from './pages/RepairsPage.jsx';
import NewRepairPage from './pages/NewRepairPage.jsx';
import RepairDetailsPage from './pages/RepairDetailsPage.jsx';

function App() {
  return (
    <Routes>
      {/* Public pages */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />

      {/* Pages for logged-in shop owners (with sidebar + topbar) */}
      <Route
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/repairs" element={<RepairsPage />} />
        <Route path="/repairs/new" element={<NewRepairPage />} />
        <Route path="/repairs/:id" element={<RepairDetailsPage />} />
      </Route>

      {/* Anything else → Repairs (ProtectedRoute sends to Login if needed) */}
      <Route path="*" element={<Navigate to="/repairs" replace />} />
    </Routes>
  );
}

export default App;
