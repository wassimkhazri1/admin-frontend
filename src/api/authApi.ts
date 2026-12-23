// src/api/authApi.ts
import axiosInstance from "./axiosInstance";

export interface LoginRequest {
  email: string;
  mot_de_passe: string;
}

export interface LoginResponse {
  token: string;
  user: {
    id: number;
    nom: string;
    prenom: string;
    email: string;
    role: string;
    telephone: string;
  };
}

export interface RegisterRequest {
  nom: string;
  prenom: string;
  email: string;
  motDePasse: string;
  telephone: string;
  role?: string; // 'client' par défaut
}

const authApi = {
  // Connexion
  async login(data: LoginRequest): Promise<LoginResponse> {
    const response = await axiosInstance.post<LoginResponse>(
      "/auth/login",
      data,
    );
    return response.data;
  },

  // Inscription
  async register(data: RegisterRequest): Promise<{ message: string }> {
    const response = await axiosInstance.post<{ message: string }>(
      "/auth/register",
      data,
    );
    return response.data;
  },

  // Déconnexion (côté client)
  logout(): void {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("user");
    window.location.href = "/login";
  },

  // Rafraîchir le token (si votre API supporte refresh token)
  async refreshToken(): Promise<{ token: string }> {
    const refreshToken = localStorage.getItem("refreshToken");
    const response = await axiosInstance.post<{ token: string }>(
      "/auth/refresh",
      { refreshToken },
    );
    return response.data;
  },

  // Vérifier si l'utilisateur est connecté
  isAuthenticated(): boolean {
    const token = localStorage.getItem("accessToken");
    return !!token;
  },

  // Récupérer l'utilisateur connecté
  getCurrentUser(): LoginResponse["user"] | null {
    const userStr = localStorage.getItem("user");
    if (userStr) {
      try {
        return JSON.parse(userStr);
      } catch {
        return null;
      }
    }
    return null;
  },
};

export default authApi;
