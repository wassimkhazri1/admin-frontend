// src/api/userApi.ts
import axiosInstance from "./axiosInstance";
import type { User, Client, Administrateur } from "../core/models/user.model"; // adaptez le chemin à votre projet

export type { User, Client, Administrateur };

export interface UserStats {
  total: number;
  clients: number;
  administrateurs: number;
  actifs: number;
  inactifs: number;
}

const BASE = "/users";

// ============================================================
// Gestion des erreurs (équivalent de handleError d'Angular)
// ============================================================

function getErrorMessage(error: any): string {
  // Erreur réseau / pas de réponse du serveur
  if (!error.response) {
    return error.message || "Une erreur est survenue lors de la requête";
  }

  const status = error.response.status;
  switch (status) {
    case 400:
      return "Requête invalide";
    case 401:
      return "Non autorisé - Veuillez vous reconnecter";
    case 403:
      return "Accès interdit - Vous n'avez pas les droits nécessaires";
    case 404:
      return "Utilisateur non trouvé";
    case 409:
      return "Conflit - Cet email est déjà utilisé";
    case 500:
      return "Erreur serveur - Veuillez réessayer plus tard";
    default:
      return error.response.data?.message || `Erreur ${status}`;
  }
}

async function request<T>(fn: () => Promise<T>): Promise<T> {
  try {
    return await fn();
  } catch (error) {
    console.error("Erreur userApi:", error);
    throw new Error(getErrorMessage(error));
  }
}

const userApi = {
  // ============================================================
  // CRUD Opérations
  // ============================================================

  /** Récupère la liste de tous les utilisateurs */
  async getAllUsers(): Promise<User[]> {
    return request(async () => {
      const response = await axiosInstance.get<User[]>(BASE);
      return response.data;
    });
  },

  /** Récupère un utilisateur par son ID */
  async getUserById(id: number): Promise<User> {
    return request(async () => {
      const response = await axiosInstance.get<User>(`${BASE}/${id}`);
      return response.data;
    });
  },

  /** Récupère un utilisateur par son email */
  async getUserByEmail(email: string): Promise<User> {
    return request(async () => {
      const response = await axiosInstance.get<User>(`${BASE}/email/${email}`);
      return response.data;
    });
  },

  /** Crée un nouvel utilisateur */
  async createUser(userData: Partial<User>): Promise<User> {
    return request(async () => {
      const response = await axiosInstance.post<User>(BASE, userData);
      return response.data;
    });
  },

  /** Met à jour un utilisateur existant */
  async updateUser(id: number, userData: Partial<User>): Promise<User> {
    return request(async () => {
      const response = await axiosInstance.put<User>(`${BASE}/${id}`, userData);
      return response.data;
    });
  },

  /** Supprime un utilisateur */
  async deleteUser(id: number): Promise<void> {
    return request(async () => {
      await axiosInstance.delete<void>(`${BASE}/${id}`);
    });
  },

  // ============================================================
  // Gestion des rôles
  // ============================================================

  /** Change le rôle d'un utilisateur */
  async changeUserRole(
    id: number,
    role: "client" | "administrateur",
  ): Promise<User> {
    return request(async () => {
      const response = await axiosInstance.patch<User>(`${BASE}/${id}/role`, {
        role,
      });
      return response.data;
    });
  },

  /** Récupère les utilisateurs par rôle */
  async getUsersByRole(role: string): Promise<User[]> {
    return request(async () => {
      const response = await axiosInstance.get<User[]>(`${BASE}/role/${role}`);
      return response.data;
    });
  },

  /** Récupère tous les clients */
  async getClients(): Promise<Client[]> {
    return request(async () => {
      const response = await axiosInstance.get<Client[]>(`${BASE}/clients`);
      return response.data;
    });
  },

  /** Récupère tous les administrateurs */
  async getAdministrateurs(): Promise<Administrateur[]> {
    return request(async () => {
      const response = await axiosInstance.get<Administrateur[]>(
        `${BASE}/administrateurs`,
      );
      return response.data;
    });
  },

  // ============================================================
  // Gestion du statut
  // ============================================================

  /** Active un utilisateur */
  async activateUser(id: number): Promise<User> {
    return request(async () => {
      const response = await axiosInstance.patch<User>(
        `${BASE}/${id}/activate`,
        {},
      );
      return response.data;
    });
  },

  /** Désactive un utilisateur */
  async deactivateUser(id: number): Promise<User> {
    return request(async () => {
      const response = await axiosInstance.patch<User>(
        `${BASE}/${id}/deactivate`,
        {},
      );
      return response.data;
    });
  },

  /** Vérifie si un utilisateur est actif */
  async isUserActive(id: number): Promise<boolean> {
    return request(async () => {
      const response = await axiosInstance.get<boolean>(
        `${BASE}/${id}/is-active`,
      );
      return response.data;
    });
  },

  // ============================================================
  // Gestion du profil
  // ============================================================

  /** Met à jour le profil de l'utilisateur courant */
  async updateProfile(userData: Partial<User>): Promise<User> {
    return request(async () => {
      const response = await axiosInstance.put<User>(
        `${BASE}/profile`,
        userData,
      );
      return response.data;
    });
  },

  /** Change le mot de passe */
  async changePassword(oldPassword: string, newPassword: string): Promise<any> {
    return request(async () => {
      const response = await axiosInstance.post(`${BASE}/change-password`, {
        oldPassword,
        newPassword,
      });
      return response.data;
    });
  },

  /** Demande une réinitialisation du mot de passe */
  async requestPasswordReset(email: string): Promise<any> {
    return request(async () => {
      const response = await axiosInstance.post(
        `${BASE}/reset-password-request`,
        { email },
      );
      return response.data;
    });
  },

  /** Réinitialise le mot de passe avec un token */
  async resetPassword(token: string, newPassword: string): Promise<any> {
    return request(async () => {
      const response = await axiosInstance.post(`${BASE}/reset-password`, {
        token,
        newPassword,
      });
      return response.data;
    });
  },

  // ============================================================
  // Gestion des préférences
  // ============================================================

  /** Met à jour les préférences de l'utilisateur */
  async updatePreferences(id: number, preferences: any): Promise<User> {
    return request(async () => {
      const response = await axiosInstance.patch<User>(
        `${BASE}/${id}/preferences`,
        { preferences },
      );
      return response.data;
    });
  },

  /** Récupère les préférences de l'utilisateur */
  async getPreferences(id: number): Promise<any> {
    return request(async () => {
      const response = await axiosInstance.get<any>(
        `${BASE}/${id}/preferences`,
      );
      return response.data;
    });
  },

  // ============================================================
  // Statistiques
  // ============================================================

  /** Récupère les statistiques des utilisateurs */
  async getUserStats(): Promise<UserStats> {
    return request(async () => {
      const response = await axiosInstance.get<UserStats>(`${BASE}/stats`);
      return response.data;
    });
  },

  /** Récupère le nombre total d'utilisateurs */
  async getTotalUsers(): Promise<number> {
    return request(async () => {
      const response = await axiosInstance.get<number>(`${BASE}/count`);
      return response.data;
    });
  },

  /** Récupère le nombre d'utilisateurs par rôle */
  async getUsersCountByRole(): Promise<any> {
    return request(async () => {
      const response = await axiosInstance.get<any>(`${BASE}/count-by-role`);
      return response.data;
    });
  },

  /** Récupère le nombre d'utilisateurs actifs/inactifs */
  async getUsersCountByStatus(): Promise<any> {
    return request(async () => {
      const response = await axiosInstance.get<any>(`${BASE}/count-by-status`);
      return response.data;
    });
  },

  /** Récupère les nouvelles inscriptions par période */
  async getNewUsersByPeriod(
    period: "day" | "week" | "month" | "year",
  ): Promise<any> {
    return request(async () => {
      const response = await axiosInstance.get<any>(`${BASE}/new-users`, {
        params: { period },
      });
      return response.data;
    });
  },

  // ============================================================
  // Recherche et filtres
  // ============================================================

  /** Recherche des utilisateurs */
  async searchUsers(query: string): Promise<User[]> {
    return request(async () => {
      const response = await axiosInstance.get<User[]>(`${BASE}/search`, {
        params: { q: query },
      });
      return response.data;
    });
  },

  /** Filtre les utilisateurs avec des critères avancés */
  async filterUsers(filters: {
    role?: string;
    status?: string;
    dateDebut?: Date;
    dateFin?: Date;
    search?: string;
  }): Promise<User[]> {
    return request(async () => {
      const params: Record<string, string> = {};
      if (filters.role) params.role = filters.role;
      if (filters.status) params.status = filters.status;
      if (filters.dateDebut) params.dateDebut = filters.dateDebut.toISOString();
      if (filters.dateFin) params.dateFin = filters.dateFin.toISOString();
      if (filters.search) params.search = filters.search;

      const response = await axiosInstance.get<User[]>(`${BASE}/filter`, {
        params,
      });
      return response.data;
    });
  },

  // ============================================================
  // Méthodes utilitaires
  // ============================================================

  /** Vérifie si un email existe déjà */
  async checkEmailExists(email: string): Promise<boolean> {
    return request(async () => {
      const response = await axiosInstance.get<boolean>(`${BASE}/check-email`, {
        params: { email },
      });
      return response.data;
    });
  },

  /** Vérifie si un numéro de téléphone existe déjà */
  async checkPhoneExists(phone: string): Promise<boolean> {
    return request(async () => {
      const response = await axiosInstance.get<boolean>(`${BASE}/check-phone`, {
        params: { phone },
      });
      return response.data;
    });
  },

  /** Récupère les derniers utilisateurs inscrits */
  async getLatestUsers(limit: number = 10): Promise<User[]> {
    return request(async () => {
      const response = await axiosInstance.get<User[]>(`${BASE}/latest`, {
        params: { limit },
      });
      return response.data;
    });
  },

  /** Récupère les utilisateurs les plus actifs */
  async getMostActiveUsers(limit: number = 10): Promise<User[]> {
    return request(async () => {
      const response = await axiosInstance.get<User[]>(`${BASE}/most-active`, {
        params: { limit },
      });
      return response.data;
    });
  },

  /** Exporte les utilisateurs en CSV */
  async exportUsersToCsv(filters?: Record<string, any>): Promise<Blob> {
    return request(async () => {
      const params: Record<string, any> = {};
      if (filters) {
        Object.keys(filters).forEach((key) => {
          if (filters[key] !== null && filters[key] !== undefined) {
            params[key] = filters[key];
          }
        });
      }

      const response = await axiosInstance.get(`${BASE}/export/csv`, {
        params,
        responseType: "blob",
      });
      return response.data;
    });
  },

  /** Importe des utilisateurs depuis un fichier CSV */
  async importUsersFromCsv(file: File): Promise<any> {
    return request(async () => {
      const formData = new FormData();
      formData.append("file", file);

      const response = await axiosInstance.post(`${BASE}/import/csv`, formData);
      return response.data;
    });
  },
};

export default userApi;
