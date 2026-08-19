import React, { useContext } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, AuthContext } from "./context/AuthContext";
import { Layout } from "./layouts/Layout";

// Pages
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Inventory from "./pages/Inventory";
import ExpiryAlerts from "./pages/ExpiryAlerts";
import LowStock from "./pages/LowStock";
import NearbyPharmacies from "./pages/NearbyPharmacies";
import TransferRequests from "./pages/TransferRequests";
import TransferDetail from "./pages/TransferDetail";
import ReportsDashboard from "./pages/ReportsDashboard";
import AnalyticsDashboard from "./pages/AnalyticsDashboard";
import Profile from "./pages/Profile";

// New Pages
import Landing from "./pages/Landing";
import ForgotPassword from "./pages/ForgotPassword";
import About from "./pages/About";
import Contact from "./pages/Contact";
import SettingsPage from "./pages/Settings";
import AdminDashboard from "./pages/AdminDashboard";
import NotificationsPage from "./pages/NotificationsPage";

// Helper to protect routes
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useContext(AuthContext);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-emerald-400 font-bold">
        Loading MediShare Network...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

// Guard specifically for Admin role
const AdminRoute = ({ children }) => {
  const { user, loading } = useContext(AuthContext);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-emerald-400 font-bold">
        Authorizing Admin Access...
      </div>
    );
  }

  if (!user || user.role !== "Admin") {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

function AppRoutes() {
  return (
    <Routes>
      {/* Public Pages */}
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />

      {/* Semi-Public Pages (Wrapped in layout, no route guard) */}
      <Route
        path="/about"
        element={
          <Layout>
            <About />
          </Layout>
        }
      />
      <Route
        path="/contact"
        element={
          <Layout>
            <Contact />
          </Layout>
        }
      />

      {/* Protected Routes */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Layout>
              <Dashboard />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/inventory"
        element={
          <ProtectedRoute>
            <Layout>
              <Inventory />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/expiry"
        element={
          <ProtectedRoute>
            <Layout>
              <ExpiryAlerts />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/lowstock"
        element={
          <ProtectedRoute>
            <Layout>
              <LowStock />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/nearby"
        element={
          <ProtectedRoute>
            <Layout>
              <NearbyPharmacies />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/transfers"
        element={
          <ProtectedRoute>
            <Layout>
              <TransferRequests />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/transfers/detail/:requestId"
        element={
          <ProtectedRoute>
            <Layout>
              <TransferDetail />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/reports"
        element={
          <ProtectedRoute>
            <Layout>
              <ReportsDashboard />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/analytics"
        element={
          <ProtectedRoute>
            <Layout>
              <AnalyticsDashboard />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <Layout>
              <Profile />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/settings"
        element={
          <ProtectedRoute>
            <Layout>
              <SettingsPage />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/notifications"
        element={
          <ProtectedRoute>
            <Layout>
              <NotificationsPage />
            </Layout>
          </ProtectedRoute>
        }
      />

      {/* Admin Specific Protected Route */}
      <Route
        path="/admin"
        element={
          <AdminRoute>
            <Layout>
              <AdminDashboard />
            </Layout>
          </AdminRoute>
        }
      />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  React.useEffect(() => {
    console.log('App mounted — React is rendering');
  }, []);

  return (
    <Router>
      <AuthProvider>
        {/* DEBUG BANNER - remove after verification */}
        <div style={{position: 'fixed', top: 12, right: 12, zIndex: 9999}}>
          <div style={{background: '#dc2626', color: 'white', padding: '6px 10px', borderRadius: 6, fontSize: 12, fontWeight: 700}}>DEV</div>
        </div>
        <AppRoutes />
      </AuthProvider>
    </Router>
  );
}
