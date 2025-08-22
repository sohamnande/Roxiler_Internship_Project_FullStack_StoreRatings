import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Header from './components/Common/Header';
import Login from './components/Auth/Login';
import Signup from './components/Auth/Signup';
import AdminDashboard from './components/Dashboard/AdminDashboard';
import NormalUserDashboard from './components/Dashboard/NormalUserDashboard';
import StoreOwnerDashboard from './components/Dashboard/StoreOwnerDashboard';

function AppContent() {
  const { currentUser } = useAuth();

  // Normalize role string if needed (optional)
  const userRole = currentUser?.role?.toLowerCase();

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="container mx-auto px-4 py-6">
        <Routes>
          <Route
            path="/"
            element={
              userRole
                ? <Navigate to={`/${userRole}`} />
                : <Navigate to="/login" />
            }
          />
          <Route
            path="/login"
            element={
              !currentUser
                ? <Login />
                : userRole
                  ? <Navigate to={`/${userRole}`} />
                  : <Navigate to="/login" />
            }
          />
          <Route
            path="/signup"
            element={
              !currentUser
                ? <Signup />
                : userRole
                  ? <Navigate to={`/${userRole}`} />
                  : <Navigate to="/login" />
            }
          />

          <Route
            path="/system_admin"
            element={userRole === 'system_admin' ? <AdminDashboard /> : <Navigate to="/login" />}
          />
          <Route
            path="/normal_user"
            element={userRole === 'normal_user' ? <NormalUserDashboard /> : <Navigate to="/login" />}
          />
          <Route
            path="/store_owner"
            element={userRole === 'store_owner' ? <StoreOwnerDashboard /> : <Navigate to="/login" />}
          />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>
    </div>
  );
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </Router>
  );
}

export default App;
