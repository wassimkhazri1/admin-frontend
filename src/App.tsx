// src/App.tsx
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import MapSelector from './pages/MapSelector/MapSelector';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/common/ProtectedRoute';
import PublicRoute from './components/common/PublicRoute';
import DashboardLayout from './components/DashboardLayout/DashboardLayout';
import Login from './components/auth/Login';
import Dashboard from './components/dashboard/Dashboard';
import Fleet from './components/Fleet/Fleet'; // Décommentez l'import
import Users from './components/Users/Users'; // Décommentez l'import
import Locations from './components/Locations/Locations';
import Payments from './components/Payments/Payments';
import Settings from './components/Settings/Settings';
// import Users from './pages/Users/Users';
import Profile from './components/Profile/Profile';
import './App.css';

const AppRoutes: React.FC = () => {
  return (
    <Routes>
      {/* Route publique */}
      <Route element={<PublicRoute />}>
        <Route path="/login" element={<Login />} />
      </Route>

      {/* Routes protégées avec layout */}
      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/fleet" element={<Fleet />} /> {/* Ajout de la route Fleet */}
          <Route path="/users" element={<Users />} />
          <Route path="/locations" element={<Locations />} />
          <Route path="/payments" element={<Payments />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/settings" element={<Settings />} />
          {/* <Route path="/users" element={<Users />} /> */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
        </Route>
      </Route>
       <Route path="/map-selector" element={<MapSelector />} />
      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
      
    </Routes>
  );
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <Toaster 
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#363636',
              color: '#fff',
            },
            success: {
              duration: 3000,
              style: {
                background: '#4CAF50',
                color: '#fff',
              },
            },
            error: {
              duration: 4000,
              style: {
                background: '#f44336',
                color: '#fff',
              },
            },
          }}
        />
        <AppRoutes />
      </AuthProvider>
    </Router>
  );
}

export default App;