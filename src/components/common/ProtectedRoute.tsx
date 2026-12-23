// src/components/common/ProtectedRoute.tsx
import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

interface ProtectedRouteProps {
  requiredRole?: string[];
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ requiredRole }) => {
  const { isAuthenticated, isLoading, user } = useAuth();

  // Afficher un loader pendant la vérification
  if (isLoading) {
    return (
      <div className="loading-screen">
        <div className="loader"></div>
        <p>Chargement...</p>
      </div>
    );
  }

  // Si non authentifié, rediriger vers login
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Si un rôle est requis, vérifier
  if (requiredRole && user) {
    if (!requiredRole.includes(user.role)) {
      return <Navigate to="/dashboard" replace />;
    }
  }

  // Afficher le composant enfant
  return <Outlet />;
};

export default ProtectedRoute;