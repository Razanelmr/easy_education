import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { LoginForm } from './components/auth/LoginForm';
import { Navbar } from './components/layout/Navbar';
import { TeacherDashboard } from './components/teacher/TeacherDashboard';
import './App.css';

// Protected Route Component
const ProtectedRoute = ({ children, allowedRoles = [] }) => {
  const { isAuthenticated, role, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
};

// Main App Layout
const AppLayout = ({ children }) => {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        {children}
      </main>
    </div>
  );
};

// Dashboard Router based on role
const DashboardRouter = () => {
  const { role } = useAuth();

  switch (role) {
    case 'teacher':
      return <TeacherDashboard />;
    case 'inspector':
      return <div>Inspector Dashboard - Coming Soon</div>;
    case 'director':
      return <div>Director Dashboard - Coming Soon</div>;
    default:
      return <Navigate to="/login" replace />;
  }
};

// App Routes
const AppRoutes = () => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <Routes>
      <Route 
        path="/login" 
        element={!isAuthenticated ? <LoginForm /> : <Navigate to="/dashboard" replace />} 
      />
      
      <Route 
        path="/dashboard" 
        element={
          <ProtectedRoute>
            <AppLayout>
              <DashboardRouter />
            </AppLayout>
          </ProtectedRoute>
        } 
      />

      <Route 
        path="/teacher/*" 
        element={
          <ProtectedRoute allowedRoles={['teacher']}>
            <AppLayout>
              <Routes>
                <Route path="dashboard" element={<TeacherDashboard />} />
                <Route path="journal" element={<div>Journal - Coming Soon</div>} />
                <Route path="pedagogical" element={<div>Pedagogical - Coming Soon</div>} />
                <Route path="attendance" element={<div>Attendance - Coming Soon</div>} />
                <Route path="grades" element={<div>Grades - Coming Soon</div>} />
                <Route path="training" element={<div>Training - Coming Soon</div>} />
                <Route path="documents" element={<div>Documents - Coming Soon</div>} />
              </Routes>
            </AppLayout>
          </ProtectedRoute>
        } 
      />

      <Route 
        path="/inspector/*" 
        element={
          <ProtectedRoute allowedRoles={['inspector']}>
            <AppLayout>
              <div>Inspector Module - Coming Soon</div>
            </AppLayout>
          </ProtectedRoute>
        } 
      />

      <Route 
        path="/director/*" 
        element={
          <ProtectedRoute allowedRoles={['director']}>
            <AppLayout>
              <div>Director Module - Coming Soon</div>
            </AppLayout>
          </ProtectedRoute>
        } 
      />

      <Route 
        path="/unauthorized" 
        element={
          <div className="min-h-screen flex items-center justify-center">
            <div className="text-center">
              <h1 className="text-2xl font-bold text-gray-900 mb-4">غير مصرح</h1>
              <p className="text-gray-600">ليس لديك الصلاحية للوصول إلى هذه الصفحة</p>
            </div>
          </div>
        } 
      />

      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
};

// Main App Component
function App() {
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
      </Router>
    </AuthProvider>
  );
}

export default App;
