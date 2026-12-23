// src/api/trottinetteApi.ts
import axiosInstance from "./axiosInstance";

export interface Trottinette {
  id_trottinette: number;
  numero_serie: string;
  latitude: number;
  longitude: number;
  niveau_batterie: number;
  statut:
    | "disponible"
    | "reservee"
    | "en_location"
    | "maintenance"
    | "hors_service";
  date_mise_en_service: string;
}

export interface TrottinetteRequest {
  numero_serie: string;
  latitude: number;
  longitude: number;
  niveau_batterie?: number;
  statut?: Trottinette["statut"];
}

const trottinetteApi = {
  // Récupérer toutes les trottinettes
  async getAll(): Promise<Trottinette[]> {
    const response = await axiosInstance.get<Trottinette[]>("/scooters");
    return response.data;
  },

  // Récupérer une trottinette par ID
  async getById(id: number): Promise<Trottinette> {
    const response = await axiosInstance.get<Trottinette>(`/scooters/${id}`);
    return response.data;
  },

  // Récupérer les trottinettes disponibles
  async getDisponibles(): Promise<Trottinette[]> {
    const response = await axiosInstance.get<Trottinette[]>(
      "/scooters/disponibles",
    );
    return response.data;
  },

  // Récupérer les trottinettes dans un rayon
  async getNearby(
    lat: number,
    lng: number,
    radius: number = 2,
  ): Promise<Trottinette[]> {
    const response = await axiosInstance.get<Trottinette[]>(
      "/scooters/nearby",
      {
        params: { lat, lng, radius },
      },
    );
    return response.data;
  },

  // Ajouter une trottinette
  async create(data: TrottinetteRequest): Promise<Trottinette> {
    const response = await axiosInstance.post<Trottinette>("/scooters", data);
    return response.data;
  },

  // Modifier une trottinette
  async update(
    id: number,
    data: Partial<TrottinetteRequest>,
  ): Promise<Trottinette> {
    const response = await axiosInstance.put<Trottinette>(
      `/scooters/${id}`,
      data,
    );
    return response.data;
  },

  // Modifier le statut d'une trottinette
  async updateStatus(
    id: number,
    statut: Trottinette["statut"],
  ): Promise<Trottinette> {
    const response = await axiosInstance.patch<Trottinette>(
      `/scooters/${id}/statut`,
      { statut },
    );
    return response.data;
  },

  // Supprimer une trottinette
  async delete(id: number): Promise<void> {
    await axiosInstance.delete(`/scooters/${id}`);
  },

  // Récupérer les statistiques de la flotte
  async getStats(): Promise<{
    total: number;
    disponible: number;
    en_location: number;
    maintenance: number;
    batterie_moyenne: number;
  }> {
    const response = await axiosInstance.get("/scooters/stats");
    return response.data;
  },
};

export default trottinetteApi;
