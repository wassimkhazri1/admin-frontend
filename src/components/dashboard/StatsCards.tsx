// src/components/dashboard/StatsCards.tsx
import React from 'react';

interface StatsCardsProps {
  stats: {
    totalLocations: number;
    chiffreAffaires: {
      aujourdhui: number;
      semaine: number;
      mois: number;
    };
  };
}

const StatsCards: React.FC<StatsCardsProps> = ({ stats }) => {
  return (
    <div className="stats-grid">
      <div className="stat-card">
        <h3>Total locations</h3>
        <p className="stat-number">{stats.totalLocations}</p>
      </div>
      <div className="stat-card">
        <h3>CA aujourd'hui</h3>
        <p className="stat-number">{stats.chiffreAffaires.aujourdhui} DT</p>
      </div>
      <div className="stat-card">
        <h3>CA cette semaine</h3>
        <p className="stat-number">{stats.chiffreAffaires.semaine} DT</p>
      </div>
      <div className="stat-card">
        <h3>CA ce mois</h3>
        <p className="stat-number">{stats.chiffreAffaires.mois} DT</p>
      </div>
    </div>
  );
};

export default StatsCards;