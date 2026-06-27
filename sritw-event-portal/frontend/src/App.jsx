// ============================================================
// App.jsx - Root component with React Router setup
// ============================================================

import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

// Context Providers
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';

// Layout
import Navbar from './components/Navbar/Navbar';

// Pages
import HomePage        from './components/Home/HomePage';
import EventsPage      from './components/Events/EventsPage';
import EventDetailPage from './components/Events/EventDetailPage';
import StudentDashboard from './components/Student/StudentDashboard';
import AdminLogin      from './components/Auth/AdminLogin';
import AdminDashboard  from './components/Admin/AdminDashboard';
import ProtectedRoute  from './components/Auth/ProtectedRoute';

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          {/* Global toast notifications */}
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 3500,
              style: {
                borderRadius: '12px',
                fontFamily: "'DM Sans', sans-serif",
                fontSize: '14px',
              },
              success: {
                iconTheme: { primary: '#6366f1', secondary: '#fff' }
              }
            }}
          />

          {/* Navbar shown on all pages */}
          <Navbar />

          {/* Page Routes */}
          <Routes>
            {/* Public Routes */}
            <Route path="/"           element={<HomePage />} />
            <Route path="/events"     element={<EventsPage />} />
            <Route path="/events/:id" element={<EventDetailPage />} />
            <Route path="/dashboard"  element={<StudentDashboard />} />

            {/* Auth */}
            <Route path="/admin/login" element={<AdminLogin />} />

            {/* Protected Admin Routes */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />

            {/* 404 Fallback */}
            <Route
              path="*"
              element={
                <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950">
                  <div className="text-center">
                    <div className="text-8xl mb-6">🚫</div>
                    <h1 className="font-display text-4xl font-bold text-gray-900 dark:text-white mb-3">
                      404 - Page Not Found
                    </h1>
                    <p className="text-gray-500 dark:text-gray-400 mb-8">
                      The page you're looking for doesn't exist.
                    </p>
                    <a
                      href="/"
                      className="px-6 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-all font-semibold"
                    >
                      Go Home
                    </a>
                  </div>
                </div>
              }
            />
          </Routes>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
