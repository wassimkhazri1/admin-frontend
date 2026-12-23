// src/components/dashboard/Dashboard.tsx
import React, { useState, useEffect } from 'react';
import StatsCards from './StatsCards';
import Charts from './Charts';
import { locationApi, trottinetteApi } from '../../api';
import toast from 'react-hot-toast';
import './Dashboard.css';

interface DashboardData {
  stats: {
    totalTrottinettes: number;
    trottinettesDisponibles: number;
    totalLocations: number;
    locationsAujourdhui: number;
    locationsEnCours: number;
    chiffreAffaires: {
      aujourdhui: number;
      semaine: number;
      mois: number;
      total: number;
    };
    tauxUtilisation: number;
    totalUtilisateurs: number;
  };
  charts: {
    locationsParJour: { date: string; count: number; revenus?: number }[];
    trottinettesPopulaires: { id: number; nom: string; nombre: number }[];
    repartitionStatut: { statut: string; count: number }[];
    revenusParMois: { mois: string; revenus: number }[];
  };
}

const Dashboard: React.FC = () => {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        // Charger toutes les données en parallèle
        const [locationsStats, trottinettes] = await Promise.all([
          locationApi.getDashboardStats(),
          trottinetteApi.getAll(),
        ]);

        // Compter les trottinettes par statut
        const parStatut: Record<string, number> = {};
        trottinettes.forEach((t) => {
          parStatut[t.statut] = (parStatut[t.statut] || 0) + 1;
        });

        setData({
          stats: {
            totalTrottinettes: trottinettes.length,
            trottinettesDisponibles: parStatut.disponible || 0,
            totalLocations: locationsStats.totalLocations || 0,
            locationsAujourdhui: locationsStats.locationsAujourdhui || 0,
            locationsEnCours: locationsStats.locationsEnCours || 0,
            chiffreAffaires: locationsStats.chiffreAffaires || {
              aujourdhui: 0,
              semaine: 0,
              mois: 0,
              total: 0,
            },
            tauxUtilisation: locationsStats.tauxUtilisation || 0,
            totalUtilisateurs: 0,
          },
          charts: {
            locationsParJour: locationsStats.locationsParJour || [],
            trottinettesPopulaires: locationsStats.trottinettesPopulaires || [],
            repartitionStatut: Object.entries(parStatut).map(
              ([statut, count]) => ({ statut, count }),
            ),
                revenusParMois:
      (locationsStats as { revenusParMois?: { mois: string; revenus: number }[] })
        .revenusParMois || [],
          },
        });
      } catch (error) {
        console.error('Erreur chargement dashboard:', error);
        toast.error('Erreur lors du chargement du tableau de bord');
      } finally {
        setLoading(false);
      }
    };

    loadDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="loader"></div>
        <p>Chargement du tableau de bord...</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="dashboard-error">
        <p>❌ Erreur lors du chargement des données</p>
        <button onClick={() => window.location.reload()}>Réessayer</button>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1>📊 Tableau de bord</h1>
        <p className="dashboard-subtitle">
          Vue d'ensemble de l'activité de la plateforme
        </p>
      </div>

      {/* Cartes de statistiques */}
      <StatsCards stats={data.stats} />

      {/* Graphiques */}
    <Charts stats={data.charts} />
    </div>
  );
};

export default Dashboard;