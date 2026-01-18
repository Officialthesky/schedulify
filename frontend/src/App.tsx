import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './hooks/useAuth';
import { BookingPage } from './pages/BookingPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { DashboardPage } from './pages/DashboardPage';
import { AvailabilityPage } from './pages/AvailabilityPage';
import './index.css';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { token, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="h-screen flex items-center justify-center">
        <div className="spinner" />
      </div>
    );
  }

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}

function HomePage() {
  const { token } = useAuth();

  if (token) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="h-screen flex flex-col overflow-hidden">
      {/* Hero Section */}
      <main className="flex-1 flex items-center justify-center px-4 py-6 relative overflow-hidden">
        {/* Decorative Background Elements */}
        <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-[var(--neon-mint)] opacity-5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 w-60 h-60 bg-[var(--neon-blue)] opacity-5 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-4xl w-full text-center relative z-10">
          {/* Logo */}
          <div className="inline-flex items-center gap-3 mb-6 fade-in-up">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[var(--neon-mint)] to-[var(--neon-blue)] flex items-center justify-center shadow-lg glow-pulse">
              <svg className="w-7 h-7 text-[var(--bg-void)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <span className="text-xl font-semibold text-[var(--text-primary)] tracking-tight">Schedulify</span>
          </div>

          {/* Main Heading */}
          <h1 className="heading-display text-4xl sm:text-5xl md:text-6xl mb-4 fade-in-up stagger-1">
            Scheduling that
            <br />
            <span className="text-gradient">feels magical</span>
          </h1>

          {/* Subheading */}
          <p className="text-base sm:text-lg text-[var(--text-secondary)] max-w-md mx-auto mb-8 fade-in-up stagger-2">
            Let your clients book appointments effortlessly.
            Built for Indian professionals.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 justify-center mb-8 fade-in-up stagger-3">
            <a href="/register" className="btn btn-primary px-8 py-3">
              Get Started Free
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </a>
            <a href="/login" className="btn btn-secondary px-8 py-3">
              Sign In
            </a>
          </div>

          {/* Features - Compact Row */}
          <div className="flex flex-wrap justify-center gap-6 text-sm text-[var(--text-muted)] fade-in-up stagger-4">
            {[
              { icon: '📅', title: 'Google Sync' },
              { icon: '💬', title: 'WhatsApp' },
              { icon: '💳', title: 'UPI Payments' },
              { icon: '🔒', title: 'No Conflicts' },
            ].map((feature, i) => (
              <div key={i} className="flex items-center gap-2">
                <span>{feature.icon}</span>
                <span>{feature.title}</span>
              </div>
            ))}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-4 text-center border-t border-[var(--border-subtle)]">
        <p className="text-xs text-[var(--text-muted)]">
          Made with ❤️ for Indian Professionals
        </p>
      </footer>
    </div>
  );
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/book/:username" element={<BookingPage />} />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <DashboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/dashboard/availability"
        element={
          <ProtectedRoute>
            <AvailabilityPage />
          </ProtectedRoute>
        }
      />
    </Routes>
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
