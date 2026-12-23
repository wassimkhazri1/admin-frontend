// src/core/models/scooter.model.ts
export interface Scooter {
  id_trottinette: number;
  numero_serie: string;
  latitude: number;
  longitude: number;
  niveau_batterie: number;
  statut: "disponible" | "en_location" | "en_maintenance" | "hors_service";
  vitesse?: number;
  temperature?: number;
  dernierMaintenance?: Date;
  createdAt: Date;
  updatedAt: Date;
  userId?: number;
  location?: {
    latitude: number;
    longitude: number;
    address?: string;
    city?: string;
    country?: string;
  };
  maintenanceHistory?: MaintenanceRecord[];
}

export interface MaintenanceRecord {
  id: number;
  date: Date;
  type: "routine" | "repair" | "inspection";
  description: string;
  cost: number;
  technician: string;
}

export interface FleetStats {
  total: number;
  disponible: number;
  enLocation: number;
  enMaintenance: number;
  horsService: number;
  tauxDisponibilite: number;
  batteryStats?: {
    average: number;
    min: number;
    max: number;
  };
  locationStats?: {
    cities: { city: string; count: number }[];
  };
}

export interface CreateScooterDto {
  numero_serie: string;
  latitude: number;
  longitude: number;
  niveau_batterie: number;
  //statut: "disponible";
  //userId?: number;
}

export interface UpdateScooterDto {
  numero_serie?: string;
  latitude?: number;
  longitude?: number;
  niveau_batterie?: number;
  statut?: "disponible" | "en_location" | "en_maintenance" | "hors_service";
  userId?: number;
}

export interface ScooterFilters {
  status?: string;
  search?: string;
  page?: number;
  limit?: number;
  minBattery?: number;
  maxBattery?: number;
  city?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
export type ScootersResponse = Scooter[] | PaginatedResponse<Scooter>;

export interface ApiError {
  message: string;
  status: number;
  errors?: { field: string; message: string }[];
}
