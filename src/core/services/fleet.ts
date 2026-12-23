// // src/core/services/fleet.service.ts
// import axios from "axios";
// import type {
//   AxiosInstance,
//   AxiosError,
//   InternalAxiosRequestConfig,
// } from "axios";
// import {
//   Scooter,
//   FleetStats,
//   CreateScooterDto,
//   UpdateScooterDto,
//   ScooterFilters,
//   ScootersResponse,
// } from "../models/scooter.model";

// export class FleetService {
//   private api: AxiosInstance;
//   private baseUrl: string;

//   constructor() {
//     this.baseUrl = process.env.REACT_APP_API_URL || "http://localhost:3000";
//     this.api = axios.create({
//       baseURL: this.baseUrl,
//       headers: {
//         "Content-Type": "application/json",
//       },
//     });

//     // Intercepteur pour ajouter le token d'authentification
//     this.api.interceptors.request.use(
//       (config: InternalAxiosRequestConfig | any) => {
//         const token = localStorage.getItem("token");
//         if (token) {
//           config.headers = config.headers || {};
//           config.headers.Authorization = `Bearer ${token}`;
//         }
//         return config;
//       },
//       (error: AxiosError) => Promise.reject(error),
//     );

//     // Intercepteur pour gérer les erreurs
//     this.api.interceptors.response.use(
//       (response) => response,
//       (error: AxiosError) => {
//         if (error.response?.status === 401) {
//           // Token expiré ou invalide
//           localStorage.removeItem("token");
//           window.location.href = "/login";
//         }
//         return Promise.reject(error);
//       },
//     );
//   }

//   // Récupérer toutes les trottinettes
//   //async getAllScooters(filters?: ScooterFilters): Promise<Scooter[]> {
//   async getAllScooters(filters?: ScooterFilters): Promise<ScootersResponse> {
//     try {
//       const params = new URLSearchParams();
//       if (filters?.status) params.append("status", filters.status);
//       if (filters?.search) params.append("search", filters.search);
//       if (filters?.page) params.append("page", filters.page.toString());
//       if (filters?.limit) params.append("limit", filters.limit.toString());

//       const response = await this.api.get(`/scooters?${params.toString()}`);
//       return response.data;
//     } catch (error) {
//       console.error("Erreur lors du chargement des scooters:", error);
//       throw error;
//     }
//   }

//   // Récupérer une trottinette par ID
//   async getScooterById(id: number): Promise<Scooter> {
//     try {
//       const response = await this.api.get(`/scooters/${id}`);
//       return response.data;
//     } catch (error) {
//       console.error(`Erreur lors du chargement du scooter ${id}:`, error);
//       throw error;
//     }
//   }

//   // Récupérer les statistiques de la flotte
//   async getStats(): Promise<{
//     total: number;
//     disponible: number;
//     en_location: number;
//     maintenance: number;
//     batterie_moyenne: number;
//   }> {
//     const response = await this.api.get("/scooters/scooters/stats");
//     return response.data;
//   }

//   // Créer une nouvelle trottinette
//   async createScooter(data: CreateScooterDto): Promise<Scooter> {
//     try {
//       const response = await this.api.post("/scooters", data);
//       return response.data;
//     } catch (error) {
//       console.error("Erreur lors de la création du scooter:", error);
//       throw error;
//     }
//   }

//   // Mettre à jour une trottinette
//   async updateScooter(id: number, data: UpdateScooterDto): Promise<Scooter> {
//     try {
//       const response = await this.api.patch(`/scooters/${id}`, data);
//       return response.data;
//     } catch (error) {
//       console.error(`Erreur lors de la mise à jour du scooter ${id}:`, error);
//       throw error;
//     }
//   }

//   // Mettre à jour le statut d'une trottinette
//   async updateScooterStatus(id: number, status: string): Promise<Scooter> {
//     try {
//       const response = await this.api.patch(`/scooters/${id}/status`, {
//         statut: status,
//       });
//       return response.data;
//     } catch (error) {
//       console.error(
//         `Erreur lors de la mise à jour du statut du scooter ${id}:`,
//         error,
//       );
//       throw error;
//     }
//   }

//   // Supprimer une trottinette
//   async deleteScooter(id: number): Promise<void> {
//     try {
//       await this.api.delete(`/scooters/${id}`);
//     } catch (error) {
//       console.error(`Erreur lors de la suppression du scooter ${id}:`, error);
//       throw error;
//     }
//   }

//   // Récupérer les statistiques de la flotte
//   async getFleetStats(): Promise<FleetStats> {
//     try {
//       const response = await this.api.get<FleetStats>(
//         "/scooters/scooters/stats",
//       );
//       return response.data;
//     } catch (error) {
//       console.error("Erreur lors du chargement des statistiques:", error);
//       throw error;
//     }
//   }

//   // Exporter les données de la flotte
//   async exportFleetData(format: "csv" | "excel" = "csv"): Promise<Blob> {
//     try {
//       const response = await this.api.get(`/scooters/export?format=${format}`, {
//         responseType: "blob",
//       });
//       return response.data;
//     } catch (error) {
//       console.error("Erreur lors de l'export des données:", error);
//       throw error;
//     }
//   }

//   // Importer des trottinettes en masse
//   async importScooters(
//     file: File,
//   ): Promise<{ imported: number; errors: string[] }> {
//     try {
//       const formData = new FormData();
//       formData.append("file", file);

//       const response = await this.api.post("/scooters/import", formData, {
//         headers: {
//           "Content-Type": "multipart/form-data",
//         },
//       });
//       return response.data;
//     } catch (error) {
//       console.error("Erreur lors de l'import des scooters:", error);
//       throw error;
//     }
//   }

//   // Mettre à jour la batterie d'une trottinette
//   async updateBatteryLevel(
//     id: number,
//     niveauBatterie: number,
//   ): Promise<Scooter> {
//     try {
//       const response = await this.api.patch(`/scooters/${id}/battery`, {
//         niveauBatterie,
//       });
//       return response.data;
//     } catch (error) {
//       console.error(
//         `Erreur lors de la mise à jour de la batterie du scooter ${id}:`,
//         error,
//       );
//       throw error;
//     }
//   }

//   // Récupérer les trottinettes disponibles
//   async getAvailableScooters(): Promise<Scooter[]> {
//     try {
//       const response = await this.api.get("/scooters/available");
//       return response.data;
//     } catch (error) {
//       console.error(
//         "Erreur lors du chargement des scooters disponibles:",
//         error,
//       );
//       throw error;
//     }
//   }

//   // Récupérer l'historique d'une trottinette
//   async getScooterHistory(id: number): Promise<any[]> {
//     try {
//       const response = await this.api.get(`/scooters/${id}/history`);
//       return response.data;
//     } catch (error) {
//       console.error(
//         `Erreur lors du chargement de l'historique du scooter ${id}:`,
//         error,
//       );
//       throw error;
//     }
//   }
// }

// src/core/services/fleet.service.ts
import axios from "axios";
import type {
  AxiosInstance,
  AxiosError,
  InternalAxiosRequestConfig,
} from "axios";
import {
  Scooter,
  FleetStats,
  CreateScooterDto,
  UpdateScooterDto,
  ScooterFilters,
  ScootersResponse,
} from "../models/scooter.model";

export class FleetService {
  private api: AxiosInstance;
  private baseUrl: string;

  constructor() {
    this.baseUrl = process.env.REACT_APP_API_URL || "http://localhost:3000";
    this.api = axios.create({
      baseURL: this.baseUrl,
      headers: {
        "Content-Type": "application/json",
      },
    });

    // Intercepteur pour ajouter le token d'authentification
    this.api.interceptors.request.use(
      (config: InternalAxiosRequestConfig | any) => {
        const token = localStorage.getItem("token");
        if (token) {
          config.headers = config.headers || {};
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error: AxiosError) => Promise.reject(error),
    );

    // Intercepteur pour gérer les erreurs
    this.api.interceptors.response.use(
      (response) => response,
      (error: AxiosError) => {
        if (error.response?.status === 401) {
          // Token expiré ou invalide
          localStorage.removeItem("token");
          window.location.href = "/login";
        }
        return Promise.reject(error);
      },
    );
  }

  // Récupérer toutes les trottinettes
  //async getAllScooters(filters?: ScooterFilters): Promise<Scooter[]> {
  async getAllScooters(filters?: ScooterFilters): Promise<ScootersResponse> {
    try {
      const params = new URLSearchParams();
      if (filters?.status) params.append("status", filters.status);
      if (filters?.search) params.append("search", filters.search);
      if (filters?.page) params.append("page", filters.page.toString());
      if (filters?.limit) params.append("limit", filters.limit.toString());

      const response = await this.api.get(`/scooters?${params.toString()}`);
      return response.data;
    } catch (error) {
      console.error("Erreur lors du chargement des scooters:", error);
      throw error;
    }
  }

  // Récupérer une trottinette par ID
  async getScooterById(id: number): Promise<Scooter> {
    try {
      const response = await this.api.get(`/scooters/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Erreur lors du chargement du scooter ${id}:`, error);
      throw error;
    }
  }

  // Récupérer les statistiques de la flotte
  async getStats(): Promise<{
    total: number;
    disponible: number;
    en_location: number;
    maintenance: number;
    batterie_moyenne: number;
  }> {
    const response = await this.api.get("/scooters/scooters/stats");
    return response.data;
  }

  // Créer une nouvelle trottinette
  async createScooter(data: CreateScooterDto): Promise<Scooter> {
    try {
      const response = await this.api.post("/scooters", data);
      return response.data;
    } catch (error) {
      console.error("Erreur lors de la création du scooter:", error);
      throw error;
    }
  }

  // Mettre à jour une trottinette
  async updateScooter(id: number, data: UpdateScooterDto): Promise<Scooter> {
    try {
      const response = await this.api.patch(`/scooters/${id}`, data);
      return response.data;
    } catch (error) {
      console.error(`Erreur lors de la mise à jour du scooter ${id}:`, error);
      throw error;
    }
  }

  // Mettre à jour le statut d'une trottinette
  async updateScooterStatus(id: number, status: string): Promise<Scooter> {
    try {
      const response = await this.api.patch(`/scooters/${id}/status`, {
        statut: status,
      });
      return response.data;
    } catch (error) {
      console.error(
        `Erreur lors de la mise à jour du statut du scooter ${id}:`,
        error,
      );
      throw error;
    }
  }

  // Supprimer une trottinette
  async deleteScooter(id: number): Promise<void> {
    try {
      await this.api.delete(`/scooters/${id}`);
    } catch (error) {
      console.error(`Erreur lors de la suppression du scooter ${id}:`, error);
      throw error;
    }
  }

  // Récupérer les statistiques de la flotte
  async getFleetStats(): Promise<FleetStats> {
    try {
      const response = await this.api.get<FleetStats>(
        "/scooters/scooters/stats",
      );
      return response.data;
    } catch (error) {
      console.error("Erreur lors du chargement des statistiques:", error);
      throw error;
    }
  }

  // Exporter les données de la flotte en CSV (généré dans le navigateur)
  async exportFleetData(): Promise<Blob> {
    const { data } = await this.api.get("/scooters");
    const colonnes = [
      "id_trottinette",
      "numero_serie",
      "statut",
      "niveau_batterie",
      "latitude",
      "longitude",
      "date_mise_en_service",
    ];
    const cellule = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const lignes = data.map((s: any) =>
      colonnes.map((c) => cellule(s[c])).join(";"),
    );
    // \uFEFF : pour que les accents s'affichent bien dans Excel
    return new Blob(["\uFEFF" + [colonnes.join(";"), ...lignes].join("\r\n")], {
      type: "text/csv;charset=utf-8",
    });
  }

  // Importer des trottinettes en masse
  async importScooters(
    file: File,
  ): Promise<{ imported: number; errors: string[] }> {
    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await this.api.post("/scooters/import", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      return response.data;
    } catch (error) {
      console.error("Erreur lors de l'import des scooters:", error);
      throw error;
    }
  }

  // Mettre à jour la batterie d'une trottinette
  async updateBatteryLevel(
    id: number,
    niveauBatterie: number,
  ): Promise<Scooter> {
    try {
      const response = await this.api.patch(`/scooters/${id}/battery`, {
        niveauBatterie,
      });
      return response.data;
    } catch (error) {
      console.error(
        `Erreur lors de la mise à jour de la batterie du scooter ${id}:`,
        error,
      );
      throw error;
    }
  }

  // Récupérer les trottinettes disponibles
  async getAvailableScooters(): Promise<Scooter[]> {
    try {
      const response = await this.api.get("/scooters/available");
      return response.data;
    } catch (error) {
      console.error(
        "Erreur lors du chargement des scooters disponibles:",
        error,
      );
      throw error;
    }
  }

  // Récupérer l'historique d'une trottinette
  async getScooterHistory(id: number): Promise<any[]> {
    try {
      const response = await this.api.get(`/scooters/${id}/history`);
      return response.data;
    } catch (error) {
      console.error(
        `Erreur lors du chargement de l'historique du scooter ${id}:`,
        error,
      );
      throw error;
    }
  }
}
