import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './components/Toast';
import Layout from './components/Layout';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import ParticipantsPage from './pages/ParticipantsPage';
import ProjectsAdminPage from './pages/ProjectsAdminPage';
import DailyReportPage from './pages/DailyReportPage';
import ScientificReportPage from './pages/ScientificReportPage';
import PublicPublicationPage from './pages/PublicPublicationPage';

function HomeSwitch() {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F4F7F6]">
        <div className="w-7 h-7 rounded-full border-2 border-emerald-600 border-t-transparent animate-spin" />
      </div>
    );
  }
  if (!user) {
    return <PublicPublicationPage />;
  }
  return <Layout />;
}

function ProtectedRoute({ children, allowedRoles }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F4F7F6]">
        <div className="w-7 h-7 rounded-full border-2 border-emerald-600 border-t-transparent animate-spin" />
      </div>
    );
  }
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }
  return children;
}

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/public" element={<PublicPublicationPage />} />
            <Route path="/public/:projectCode" element={<PublicPublicationPage />} />

            <Route path="/" element={<HomeSwitch />}>
              <Route index element={<DashboardPage />} />
              <Route
                path="participants"
                element={
                  <ProtectedRoute allowedRoles={['ADMIN']}>
                    <ParticipantsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="projets-admin"
                element={
                  <ProtectedRoute allowedRoles={['ADMIN']}>
                    <ProjectsAdminPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="rapport-quotidien"
                element={
                  <ProtectedRoute allowedRoles={['ADMIN', 'CHEF_GROUPE']}>
                    <DailyReportPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="restitution"
                element={
                  <ProtectedRoute>
                    <ScientificReportPage />
                  </ProtectedRoute>
                }
              />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ToastProvider>
  );
}
