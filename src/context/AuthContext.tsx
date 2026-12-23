// src/context/AuthContext.tsx
import React, { createContext, useState, useContext, useEffect, ReactNode } from 'react';
import authApi from '../api/authApi';
import toast from 'react-hot-toast';

interface User {
  id: number;
  nom: string;
  prenom: string;
  email: string;
  role: string;
  telephone: string;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, mot_de_passe: string) => Promise<void>;
  logout: () => void;
  checkAuth: () => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Vérifier l'authentification au chargement
  useEffect(() => {
    checkAuth();
  }, []);

  // Fonction de login
  const login = async (email: string, mot_de_passe: string): Promise<void> => {
    setIsLoading(true);
    try {
      const response = await authApi.login({ email, mot_de_passe });
      
      // Stocker le token et l'utilisateur
      localStorage.setItem('token', response.token);
      localStorage.setItem('user', JSON.stringify(response.user));
      
      setUser(response.user);
      toast.success(`Bienvenue ${response.user.prenom} ${response.user.nom} !`);
    } catch (error) {
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  // Fonction de logout
  const logout = (): void => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    toast.success('Déconnexion réussie');
  };

  // Vérifier l'authentification
  const checkAuth = async (): Promise<boolean> => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem('token');
      const userStr = localStorage.getItem('user');

      if (!token || !userStr) {
        setUser(null);
        return false;
      }

      // Vérifier si le token est valide (optionnel)
      // Vous pouvez appeler un endpoint /auth/verify si vous en avez un
      const userData = JSON.parse(userStr);
      setUser(userData);
      return true;
    } catch (error) {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('user');
      setUser(null);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const value: AuthContextType = {
    user,
    isAuthenticated: !!user,
    isLoading,
    login,
    logout,
    checkAuth,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// Hook personnalisé pour utiliser le contexte
export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth doit être utilisé à l\'intérieur d\'un AuthProvider');
  }
  return context;
};