import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from 'next-themes';
import { Toaster } from './components/ui/sonner';
import useAuthStore from './stores/authStore';
import AppShell from './components/layout/AppShell';

// Auth pages
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import VerifyOTP from './pages/auth/VerifyOTP';
import ForgotPassword from './pages/auth/ForgotPassword';

// App pages
import Home from './pages/Home';
import Tents from './pages/Tents';
import NewTent from './pages/NewTent';
import TentDetail from './pages/TentDetail';
import SettleUp from './pages/SettleUp';
import TrailMap from './pages/TrailMap';
import Balances from './pages/Balances';
import Settings from './pages/Settings';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime:  5  * 60 * 1000,
      gcTime:     30 * 60 * 1000,
      retry: 2,
      refetchOnWindowFocus: false,
    },
  },
});

function ProtectedLayout() {
  const isAuthenticated = useAuthStore(s => s.isAuthenticated);
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <AppShell />;
}

function PublicRoute({ children }) {
  const isAuthenticated = useAuthStore(s => s.isAuthenticated);
  if (isAuthenticated) return <Navigate to="/home" replace />;
  return children;
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
        <BrowserRouter>
          <Toaster position="top-center" richColors closeButton />
          <Routes>
            {/* Root redirect */}
            <Route path="/" element={<Navigate to="/home" replace />} />

            {/* Public routes */}
            <Route path="/login"           element={<PublicRoute><Login /></PublicRoute>} />
            <Route path="/register"        element={<PublicRoute><Register /></PublicRoute>} />
            <Route path="/verify-otp"      element={<VerifyOTP />} />
            <Route path="/forgot-password" element={<PublicRoute><ForgotPassword /></PublicRoute>} />

            {/* Protected routes (all wrapped by AppShell) */}
            <Route element={<ProtectedLayout />}>
              <Route path="/home"                    element={<Home />} />
              <Route path="/tents"                   element={<Tents />} />
              <Route path="/tents/new"               element={<NewTent />} />
              <Route path="/tents/:id"               element={<TentDetail />} />
              <Route path="/tents/:id/settle"        element={<SettleUp />} />
              <Route path="/tents/:id/trail-map"     element={<TrailMap />} />
              <Route path="/balances"                element={<Balances />} />
              <Route path="/settings"                element={<Settings />} />
            </Route>

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/home" replace />} />
          </Routes>
        </BrowserRouter>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
