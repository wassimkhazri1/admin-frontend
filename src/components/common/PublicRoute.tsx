// src/components/common/PublicRoute.tsx
import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const PublicRoute: React.FC = () => {
  const { isAuthenticated, isLoading } = useAuth();

  // Afficher un loader pendant la vérification
  if (isLoading) {
    return (
      <div className="loading-screen">
        <div className="loader"></div>
        <p>Chargement...</p>
      </div>
    );
  }

  // Si déjà authentifié, rediriger vers dashboard
  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  // Afficher le composant enfant (login)
  return <Outlet />;
};

export default PublicRoute;