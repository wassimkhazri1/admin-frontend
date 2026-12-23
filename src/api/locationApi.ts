// src/api/locationApi.ts
import axiosInstance from "./axiosInstance";

// ============ TYPES ============
export interface Location {
  id_location: number;
  id_reservation: number;
  date_debut: string;
  date_fin: string | null;
  latitude_debut: number;
  longitude_debut: number;
  latitude_fin: number | null;
  longitude_fin: number | null;
  distance_parcourue: number | null;
  duree: number | null;
  tarifTotal?: number;
  reservation?: { statut?: string };
}

// ✅ Ton type DashboardStats conservé
export interface DashboardStats {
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
  locationsParJour: { date: string; count: number }[];
  trottinettesPopulaires: { id: number; nom: string; nombre: number }[];
}

// Alias pour compatibilité avec Angular (même structure)
export type LocationStats = DashboardStats;

export interface RecentActivity {
  id: number;
  type:
    | "debut_location"
    | "fin_location"
    | "nouvelle_reservation"
    | "annulation"
    | "paiement";
  message: string;
  date: string;
  user: string;
  status?: string;
  details?: any;
  icon?: string;
  color?: string;
}

// ============ SERVICE ============
const API_URL = "/locations";

const locationApi = {
  // ---------- getAllLocations (comme Angular) ----------
  async getAllLocations(): Promise<Location[]> {
    console.log("📡 getAllLocations appelé");
    console.log("🔑 Token présent:", !!localStorage.getItem("token"));

    const { data } = await axiosInstance.get<Location[]>(API_URL);
    console.log("✅ Locations reçues:", data.length);

    return data.map((location) => ({
      ...location,
      tarifTotal: calculateTarif(location),
    }));
  },

  // ---------- getLocationById ----------
  async getLocationById(id: number): Promise<Location> {
    const { data } = await axiosInstance.get<Location>(`${API_URL}/${id}`);
    return data;
  },

  // ---------- getLocationsByClient ----------
  async getLocationsByClient(clientId: number): Promise<Location[]> {
    const { data } = await axiosInstance.get<Location[]>(
      `${API_URL}/client/${clientId}`,
    );
    return data;
  },

  // ---------- getByTrottinette (gardé de ton React) ----------
  async getByTrottinette(trottinetteId: number): Promise<Location[]> {
    const { data } = await axiosInstance.get<Location[]>(
      `${API_URL}/trottinette/${trottinetteId}`,
    );
    return data;
  },

  // ---------- getLocationStats (comme Angular) ----------
  async getLocationStats(): Promise<DashboardStats> {
    const statsUrl = `${API_URL}/stats`;
    console.log("📡 Appel stats vers:", statsUrl);

    const { data } = await axiosInstance.get<DashboardStats>(statsUrl);
    return data;
  },

  // ---------- getDashboardStats (ton React, gardé) ----------
  async getDashboardStats(): Promise<DashboardStats> {
    const { data } = await axiosInstance.get<DashboardStats>(
      `${API_URL}/stats/dashboard`,
    );
    return data;
  },

  // ---------- getAujourdhui (gardé de ton React) ----------
  async getAujourdhui(): Promise<Location[]> {
    const { data } = await axiosInstance.get<Location[]>(
      `${API_URL}/aujourdhui`,
    );
    return data;
  },

  // ---------- getRevenus (gardé de ton React) ----------
  async getRevenus(
    periode: "jour" | "semaine" | "mois" | "annee",
  ): Promise<{ total: number; details: any }> {
    const { data } = await axiosInstance.get<{ total: number; details: any }>(
      `${API_URL}/revenus`,
      { params: { periode } },
    );
    return data;
  },

  // ---------- getWeeklyStats ----------
  async getWeeklyStats(): Promise<any> {
    const { data } = await axiosInstance.get(`${API_URL}/stats/weekly`);
    return data;
  },

  // ---------- getWeeklyStatsByDate ----------
  async getWeeklyStatsByDate(year?: number, week?: number): Promise<any> {
    const params: Record<string, number> = {};
    if (year) params.year = year;
    if (week) params.week = week;

    const { data } = await axiosInstance.get(`${API_URL}/stats/weekly`, {
      params,
    });
    return data;
  },

  // ---------- getMonthlyStats ----------
  async getMonthlyStats(): Promise<any> {
    const { data } = await axiosInstance.get(`${API_URL}/stats/monthly`);
    return data;
  },

  // ---------- getDailyStats ----------
  async getDailyStats(startDate: string, endDate: string): Promise<any> {
    const { data } = await axiosInstance.get(`${API_URL}/stats/daily`, {
      params: { start: startDate, end: endDate },
    });
    return data;
  },

  // ---------- getRecentActivities ----------
  async getRecentActivities(limit: number = 10): Promise<RecentActivity[]> {
    const { data } = await axiosInstance.get<RecentActivity[]>(
      `${API_URL}/activities/recent`,
      { params: { limit } },
    );
    return data;
  },

  // ---------- getRecentActivitiesByType ----------
  async getRecentActivitiesByType(
    type: string,
    limit: number = 10,
  ): Promise<RecentActivity[]> {
    const { data } = await axiosInstance.get<RecentActivity[]>(
      `${API_URL}/activities/recent`,
      { params: { type, limit } },
    );
    return data;
  },

  // ---------- getUserActivities ----------
  async getUserActivities(
    userId: number,
    limit: number = 10,
  ): Promise<RecentActivity[]> {
    const { data } = await axiosInstance.get<RecentActivity[]>(
      `${API_URL}/activities/user/${userId}`,
      { params: { limit } },
    );
    return data;
  },
};

// ============ HELPERS (copie Angular) ============

export function calculateTarif(location: Location): number {
  const tarifParMinute = 0.5;
  const tarifParKm = 1;

  let total = 0;
  if (location.duree) {
    total += location.duree * tarifParMinute;
  }
  if (location.distance_parcourue) {
    total += parseFloat(String(location.distance_parcourue)) * tarifParKm;
  }
  return Math.round(total * 1000) / 1000;
}

export function getLocationStatus(location: Location): string {
  if (location.date_fin) {
    return "terminee";
  }
  return location.reservation?.statut || "en_cours";
}

export function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    en_attente: "#FFA726",
    confirmee: "#42A5F5",
    en_cours: "#FF9800",
    terminee: "#4CAF50",
    annulee: "#EF5350",
  };
  return colors[status] || "#666";
}

export function getStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    en_attente: "En attente",
    confirmee: "Confirmée",
    en_cours: "En cours",
    terminee: "Terminée",
    annulee: "Annulée",
  };
  return labels[status] || status;
}

export default locationApi;
