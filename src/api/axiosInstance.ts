// src/api/axiosInstance.ts
import axios from "axios";
import type { AxiosRequestConfig, AxiosError } from "axios";
import toast from "react-hot-toast";

const API_BASE_URL = "http://localhost:3000";

const axiosInstance = axios.create({
  baseURL: process.env.REACT_APP_API_URL || API_BASE_URL,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

// 📥 Intercepteur de REQUÊTE
axiosInstance.interceptors.request.use(
  (config: AxiosRequestConfig | any) => {
    const token = localStorage.getItem("token");

    if (token) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
    }

    console.log(
      `🚀 Requête envoyée : ${config.method?.toUpperCase()} ${config.url}`,
    );

    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  },
);

// 📤 Intercepteur de RÉPONSE
axiosInstance.interceptors.response.use(
  (response) => {
    console.log(`✅ Réponse reçue : ${response.status} ${response.config.url}`);
    return response;
  },
  (error: AxiosError) => {
    if (error.response) {
      const status = error.response.status;

      switch (status) {
        case 400:
          toast.error("Données invalides. Veuillez vérifier vos informations.");
          break;
        case 401:
          if (error.config?.url?.includes("/auth/login")) {
            toast.error("Mot de passe incorrect.");
            break;
          }
          toast.error("Session expirée. Veuillez vous reconnecter.");
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          window.location.href = "/login";
          break;
        case 403:
          toast.error("Vous n'avez pas les droits nécessaires.");
          break;
        case 404:
          toast.error("Ressource non trouvée.");
          break;
        case 409:
          toast.error("Conflit : Cette ressource existe déjà.");
          break;
        case 422:
          toast.error("Données invalides. Vérifiez votre saisie.");
          break;
        case 500:
          toast.error("Erreur interne du serveur. Réessayez plus tard.");
          break;
        default:
          toast.error(`Erreur ${status}: Une erreur est survenue.`);
      }
    } else if (error.request) {
      toast.error(
        "Impossible de contacter le serveur. Vérifiez votre connexion.",
      );
    } else {
      toast.error("Erreur de configuration de la requête.");
    }

    return Promise.reject(error);
  },
);

export default axiosInstance;
