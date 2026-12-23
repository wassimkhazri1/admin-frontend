// src/components/dashboard/Dashboard.tsx
import React, { useState, useEffect } from 'react';
import StatsCards from './StatsCards';
import Charts from './Charts';
import { locationApi, trottinetteApi, userApi } from '../../api';
import { FleetService } from '../../core/services/fleet';
import toast from 'react-hot-toast';
import trottinetteApi1 from '../../api/trottinetteApi';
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
    // trottinettesPopulaires: { id: number; nom: string; nombre: number }[];
    trottinettesPopulaires: { id: number; nombre: number }[];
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


        const [locationsStats, trottinettesStats] = await Promise.all([
  locationApi.getDashboardStats(),
  trottinetteApi.getStats(),
]);

setData({
  stats: {
    totalTrottinettes: trottinettesStats.total || 0,
    trottinettesDisponibles: trottinettesStats.disponible || 0,
    totalLocations: locationsStats.totalLocations || 0,
    locationsAujourdhui: locationsStats.locationsAujourdhui || 0,
    locationsEnCours: locationsStats.locationsEnCours || 0,
    chiffreAffaires: locationsStats.chiffreAffaires || { aujourdhui: 0, semaine: 0, mois: 0, total: 0 },
    tauxUtilisation: locationsStats.tauxUtilisation || 0,
    totalUtilisateurs: 0,
  },
  charts: {
    locationsParJour: locationsStats.locationsParJour || [],
    trottinettesPopulaires: locationsStats.trottinettesPopulaires || [],
    repartitionStatut: /*locationsStats.repartitionStatut ||*/ [],
    revenusParMois: /*locationsStats.revenusParMois ||*/ [],
  },
});

        // Charger toutes les données en parallèle
        // const [locationsStats, trottinettesStats/*, usersStats*/] = await Promise.all([
        //   locationApi.getDashboardStats(),
        //   trottinetteApi.getStats(),
        //   /*userApi.getUserStats(),*/
        // ]);

        // Construire les données du dashboard
        // setData({
        //   stats: {
        //     totalTrottinettes: trottinettesStats.total || 0,
        //     trottinettesDisponibles: trottinettesStats.disponible || 0,
        //     totalLocations: locationsStats.totalLocations || 0,
        //     locationsAujourdhui: locationsStats.locationsAujourdhui || 0,
        //     locationsEnCours: locationsStats.locationsEnCours || 0,
        //     chiffreAffaires: locationsStats.chiffreAffaires || {
        //       aujourdhui: 0,
        //       semaine: 0,
        //       mois: 0,
        //       total: 0,
        //     },
        //     tauxUtilisation: locationsStats.tauxUtilisation || 0,
        //     totalUtilisateurs: /*usersStats.total ||*/ 0,
        //   },
        //   charts: {
        //     locationsParJour: locationsStats.locationsParJour || [],
        //     trottinettesPopulaires: /*locationsStats.trottinettesPopulaires ||*/ [],
        //     repartitionStatut: [
        //       { statut: 'disponible', count: trottinettesStats.disponible || 0 },
        //       { statut: 'en_location', count: trottinettesStats.en_location || 0 },
        //       { statut: 'maintenance', count: trottinettesStats.maintenance || 0 },
        //      /* { statut: 'hors_service', count: trottinettesStats.hors_service || 0 },*/
        //     ].filter(item => item.count > 0),
        //     revenusParMois: /*locationsStats.revenusParMois ||*/ [],
        //   },
        // });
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
