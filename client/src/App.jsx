import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppointmentsPage } from './features/appointments/AppointmentsPage';
import { AuthPage } from './features/auth/AuthPage';
import { DoctorDetailPage } from './features/doctors/DoctorDetailPage';
import { DoctorsPage } from './features/doctors/DoctorsPage';
import { NotFoundPage } from './features/not-found/NotFoundPage';
import { AuthProvider } from './shared/auth/AuthContext';
import { ProtectedRoute } from './shared/auth/ProtectedRoute';
import { Navbar } from './shared/ui/Navbar';

export function AppRoutes() {
  return (
    <div className="app-shell">
      <Navbar />
      <main className="app-main">
        <Routes>
          <Route path="/" element={<Navigate to="/doctors" replace />} />
          <Route path="/login" element={<AuthPage initialMode="login" />} />
          <Route path="/register" element={<AuthPage initialMode="register" />} />
          <Route
            path="/doctors"
            element={
              <ProtectedRoute>
                <DoctorsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/doctors/:id"
            element={
              <ProtectedRoute>
                <DoctorDetailPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/appointments"
            element={
              <ProtectedRoute>
                <AppointmentsPage />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
