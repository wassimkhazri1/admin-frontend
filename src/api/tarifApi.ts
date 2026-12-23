// src/api/tarifApi.ts
import axiosInstance from "./axiosInstance";

export interface Tarif {
  id_tarif: number;
  prix_deverrouillage: number;
  prix_par_minute: number;
  date_application: string;
}

const tarifApi = {
  // Récupérer le tarif actuel
  async getCurrent(): Promise<Tarif> {
    const response = await axiosInstance.get<Tarif>("/tarifs/current");
    return response.data;
  },

  // Récupérer l'historique des tarifs
  async getHistorique(): Promise<Tarif[]> {
    const response = await axiosInstance.get<Tarif[]>("/tarifs/historique");
    return response.data;
  },

  // Mettre à jour les tarifs
  async update(data: {
    prix_deverrouillage: number;
    prix_par_minute: number;
  }): Promise<Tarif> {
    const response = await axiosInstance.post<Tarif>("/tarifs", data);
    return response.data;
  },
};

export default tarifApi;
