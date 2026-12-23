export interface User {
  id?: number;
  nom?: string;
  prenom?: string;
  email?: string;
  motDePasse?: string;
  telephone?: string;
  role?: "client" | "administrateur";
  dateCreation?: Date;
  solde?: number;
  token?: string;
  actif?: boolean; // Ajout de la propriété actif
}

export interface Client extends User {
  role?: "client";
  dateNaissance?: Date;
  moyenPaiement?: string;
}

export interface Administrateur extends User {
  role?: "administrateur";
  niveauAcces?: "super" | "standard";
}

// Utilitaires de type garde, pratiques en React pour discriminer
// un User en Client ou Administrateur selon son rôle.
export function isClient(user: User): user is Client {
  return user.role === "client";
}

export function isAdministrateur(user: User): user is Administrateur {
  return user.role === "administrateur";
}
