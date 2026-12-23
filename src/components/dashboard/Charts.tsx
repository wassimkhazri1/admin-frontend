// src/components/dashboard/Charts.tsx
import React from 'react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Area,
  AreaChart,
} from 'recharts';

interface ChartsProps {
  stats: {
    locationsParJour?: { date: string; count: number; revenus?: number }[];
    trottinettesPopulaires?: { id: number; nom: string; nombre: number }[];
    repartitionStatut?: { statut: string; count: number }[];
    revenusParMois?: { mois: string; revenus: number }[];
  };
  loading?: boolean;
}

// Couleurs pour les graphiques
const COLORS = ['#4CAF50', '#2196F3', '#FF9800', '#F44336', '#9C27B0', '#00BCD4'];
const STATUS_COLORS = {
  disponible: '#4CAF50',
  reservee: '#FF9800',
  en_location: '#2196F3',
  maintenance: '#F44336',
  hors_service: '#9E9E9E',
};
const STATUS_LABELS = {
  disponible: 'Disponible',
  reservee: 'Réservée',
  en_location: 'En location',
  maintenance: 'En maintenance',
  hors_service: 'Hors service',
};

const Charts: React.FC<ChartsProps> = ({ stats, loading = false }) => {
  // Données par défaut
  const data = stats || {
    locationsParJour: [],
    trottinettesPopulaires: [],
    repartitionStatut: [],
    revenusParMois: [],
  };

  // Squelette de chargement
  if (loading) {
    return (
      <div className="charts-grid">
        <div className="chart-card skeleton-chart">
          <div className="skeleton-title"></div>
          <div className="skeleton-chart-area"></div>
        </div>
        <div className="chart-card skeleton-chart">
          <div className="skeleton-title"></div>
          <div className="skeleton-chart-area"></div>
        </div>
        <div className="chart-card skeleton-chart">
          <div className="skeleton-title"></div>
          <div className="skeleton-chart-area"></div>
        </div>
      </div>
    );
  }

  // Formater les dates
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' });
  };

  // Formater les montants
  const formatCurrency = (value: number) => {
    return `${value.toFixed(3)} DT`;
  };

  return (
    <div className="charts-grid">
      {/* Graphique 1 : Locations par jour (Line Chart) */}
      <div className="chart-card">
        <h3 className="chart-title">📊 Locations par jour</h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={data.locationsParJour || []}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis 
              dataKey="date" 
              tickFormatter={formatDate}
              interval="preserveStartEnd"
            />
            <YAxis />
<Tooltip 
  formatter={(value) => [`${Number(value)} locations`, 'Nombre']}
  labelFormatter={(label) => formatDate(String(label))}
/>
            <Legend />
            <Line 
              type="monotone" 
              dataKey="count" 
              stroke="#2196F3" 
              strokeWidth={2}
              dot={{ r: 4 }}
              name="Locations"
            />
            {data.locationsParJour?.[0]?.revenus !== undefined && (
              <Line 
                type="monotone" 
                dataKey="revenus" 
                stroke="#4CAF50" 
                strokeWidth={2}
                dot={{ r: 4 }}
                name="Revenus (DT)"
                yAxisId="right"
              />
            )}
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Graphique 2 : Répartition des statuts (Pie Chart) */}
      <div className="chart-card">
        <h3 className="chart-title">🎯 Répartition de la flotte</h3>
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={data.repartitionStatut || []}
              cx="50%"
              cy="50%"
              labelLine={true}
label={(props: any) => {
  const { statut, count, percent = 0 } = props as { statut: string; count: number; percent?: number };
  return `${STATUS_LABELS[statut as keyof typeof STATUS_LABELS]}: ${count} (${(percent * 100).toFixed(0)}%)`;
}}
              outerRadius={100}
              fill="#8884d8"
              dataKey="count"
              nameKey="statut"
            >
              {(data.repartitionStatut || []).map((entry, index) => (
                <Cell 
                  key={`cell-${index}`} 
                  fill={STATUS_COLORS[entry.statut as keyof typeof STATUS_COLORS] || COLORS[index % COLORS.length]} 
                />
              ))}
            </Pie>
<Tooltip 
  formatter={(value, name) => [
    `${Number(value)} trottinettes`,
    STATUS_LABELS[String(name) as keyof typeof STATUS_LABELS] || String(name)
  ]}
/>
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Graphique 3 : Revenus par mois (Bar Chart) */}
      <div className="chart-card">
        <h3 className="chart-title">💰 Revenus par mois</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data.revenusParMois || []}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="mois" />
            <YAxis tickFormatter={(value) => `${value} DT`} />
           <Tooltip formatter={(value) => formatCurrency(Number(value))} />
            <Legend />
            <Bar dataKey="revenus" fill="#4CAF50" name="Revenus" radius={[4, 4, 0, 0]}>
              {(data.revenusParMois || []).map((entry, index) => (
                <Cell 
                  key={`cell-${index}`} 
                  fill={COLORS[index % COLORS.length]} 
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Graphique 4 : Trottinettes populaires (Bar Chart horizontal) */}
      {data.trottinettesPopulaires && data.trottinettesPopulaires.length > 0 && (
        <div className="chart-card">
          <h3 className="chart-title">🏆 Trottinettes les plus utilisées</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart 
              data={data.trottinettesPopulaires} 
              layout="vertical"
              margin={{ left: 80 }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" />
              <YAxis dataKey="nom" type="category" />
              <Tooltip formatter={(value) => [`${Number(value)} locations`, 'Utilisations']} />
              <Legend />
              <Bar dataKey="nombre" fill="#FF9800" name="Nombre de locations" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Graphique 5 : Tendance des locations (Area Chart) */}
      <div className="chart-card">
        <h3 className="chart-title">📈 Évolution des locations</h3>
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={data.locationsParJour || []}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" tickFormatter={formatDate} />
            <YAxis />
            <Tooltip 
              formatter={(value) => [`${Number(value)} locations`, 'Locations']}
              labelFormatter={(label) => formatDate(String(label))}
            />
            <Legend />
            <Area 
              type="monotone" 
              dataKey="count" 
              stroke="#9C27B0" 
              fill="#9C27B0" 
              fillOpacity={0.3}
              name="Locations"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default Charts;