// src/components/layout/Sidebar/Sidebar.tsx
import React from 'react';
import { MenuItem } from '../DashboardLayout/DashboardLayout';
import './Sidebar.css';

interface SidebarProps {
  isCollapsed: boolean;
  isMobileOpen: boolean;
  isMobile: boolean;
  menuItems: MenuItem[];
  currentRoute: string;
  user: any;
  onNavigate: (path: string) => void;
  onToggle: () => void;
  onCloseMobile: () => void;
  isRouteActive: (path: string) => boolean;
  hasRole: (roles: string[]) => boolean;
}

const Sidebar: React.FC<SidebarProps> = ({
  isCollapsed,
  isMobileOpen,
  isMobile,
  menuItems,
  currentRoute,
  user,
  onNavigate,
  onToggle,
  onCloseMobile,
  isRouteActive,
  hasRole,
}) => {
  // Récupérer les initiales de l'utilisateur
  const getUserInitials = (): string => {
    if (!user) return 'U';
    const nom = user.nom || '';
    const prenom = user.prenom || '';
    return (prenom.charAt(0) + nom.charAt(0)).toUpperCase() || 'U';
  };

  // Récupérer le nom complet
  const getUserFullName = (): string => {
    if (!user) return 'Utilisateur';
    return `${user.prenom || ''} ${user.nom || ''}`.trim() || 'Utilisateur';
  };

  // Déconnexion
  const handleLogout = () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('user');
    window.location.href = '/login';
  };

  const sidebarClasses = `sidebar ${isCollapsed ? 'collapsed' : ''} ${isMobileOpen ? 'mobile-open' : ''}`;

  return (
    <aside className={sidebarClasses}>
      {/* Header - Logo */}
      <div className="sidebar-header">
        <div 
          className="logo" 
          onClick={() => onNavigate('/dashboard')}
        >
          <span className="logo-icon">🛴</span>
          {!isCollapsed && (
            <span className="logo-text">Scooter Admin</span>
          )}
        </div>

        {/* Bouton fermeture (mobile) */}
        {isMobile && (
          <button 
            className="close-btn" 
            onClick={onToggle}
            aria-label="Fermer le menu"
          >
            ✕
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav className="sidebar-nav">
        <ul className="nav-list">
          {menuItems.map((item) => {
            if (!hasRole(item.roles)) return null;
            
            return (
              <li key={item.path} className="nav-item">
                <div
                  className={`nav-link ${isRouteActive(item.path) ? 'active' : ''}`}
                  onClick={() => onNavigate(item.path)}
                >
                  <span className="nav-icon">{item.icon}</span>
                  {!isCollapsed && (
                    <span className="nav-label">{item.label}</span>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Footer - Utilisateur */}
      <div className="sidebar-footer">
        <div className={`user-info ${isCollapsed ? 'collapsed' : ''}`}>
          <div className="user-avatar">
            {getUserInitials()}
          </div>
          {!isCollapsed && (
            <div className="user-details">
              <span className="user-name">{getUserFullName()}</span>
              <span className="user-role">{user?.role || 'Utilisateur'}</span>
            </div>
          )}
        </div>

        <button className="logout-btn" onClick={handleLogout}>
          <span className="logout-icon">🚪</span>
          {!isCollapsed && <span>Déconnexion</span>}
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;