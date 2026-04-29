import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import StudentDashboard from './pages/StudentDashboard';
import AdminDashboard from './pages/AdminDashboard';
import MaintenanceDashboard from './pages/MaintenanceDashboard';
import ComplaintForm from './pages/ComplaintForm';
import RoomManagement from './pages/RoomManagement';
import ScheduleManagement from './pages/ScheduleManagement';
import NotFound from './pages/NotFound';

// Redirect / to the correct dashboard based on role
const HomeRedirect = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;

  switch (user.role) {
    case 'student': return <Navigate to="/student" replace />;
    case 'admin':
    case 'warden': return <Navigate to="/admin" replace />;
    case 'maintenance': return <Navigate to="/maintenance" replace />;
    default: return <Navigate to="/login" replace />;
  }
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <div className="min-h-screen bg-slate-950 relative overflow-x-hidden">
          {/* Global Background Image & Overlay */}
          <div className="fixed inset-0 z-0 pointer-events-none" style={{ backgroundImage: "url('/infra12.png')", backgroundSize: "cover", backgroundPosition: "center" }}></div>
          <div className="fixed inset-0 bg-slate-950/85 z-0 pointer-events-none"></div>

          {/* Main App Content */}
          <div className="relative z-10 min-h-screen flex flex-col">
            <Navbar />
            <Toaster
              position="top-right"
              toastOptions={{
                style: {
                  background: '#1e293b',
                  color: '#e2e8f0',
                  border: '1px solid rgba(71, 85, 105, 0.5)',
                  borderRadius: '12px',
                  fontSize: '14px',
                },
                success: {
                  iconTheme: { primary: '#4ade80', secondary: '#1e293b' },
                },
                error: {
                  iconTheme: { primary: '#ef4444', secondary: '#1e293b' },
                },
              }}
            />
            <div className="flex-1">
              <Routes>
                {/* Public */}
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />

                {/* Home redirect */}
                <Route path="/" element={<HomeRedirect />} />

                {/* Student */}
                <Route path="/student" element={
                  <ProtectedRoute roles={['student']}>
                    <StudentDashboard />
                  </ProtectedRoute>
                } />
                <Route path="/complaint/new" element={
                  <ProtectedRoute roles={['student']}>
                    <ComplaintForm />
                  </ProtectedRoute>
                } />

                {/* Admin / Warden */}
                <Route path="/admin" element={
                  <ProtectedRoute roles={['admin', 'warden']}>
                    <AdminDashboard />
                  </ProtectedRoute>
                } />
                <Route path="/rooms" element={
                  <ProtectedRoute roles={['admin', 'warden']}>
                    <RoomManagement />
                  </ProtectedRoute>
                } />
                <Route path="/schedules" element={
                  <ProtectedRoute roles={['admin', 'warden']}>
                    <ScheduleManagement />
                  </ProtectedRoute>
                } />

                {/* Maintenance */}
                <Route path="/maintenance" element={
                  <ProtectedRoute roles={['maintenance']}>
                    <MaintenanceDashboard />
                  </ProtectedRoute>
                } />

                {/* 404 */}
                <Route path="*" element={<NotFound />} />
              </Routes>
            </div>
          </div>
        </div>
      </AuthProvider>
    </Router>
  );
}

export default App;
