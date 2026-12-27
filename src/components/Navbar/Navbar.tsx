// src/components/Navbar/Navbar.tsx
import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import Notifications from './Notifications';
import useClickOutside from '../../hooks/useClickOutside';
import './Navbar.css';

interface NavbarProps {
  isSidebarCollapsed: boolean;
  isMobile: boolean;
  user: any;
  onToggleSidebar: () => void;
  onNavigate: (path: string) => void;
}

const Navbar: React.FC<NavbarProps> = ({
  isSidebarCollapsed,
  isMobile,
  user,
  onToggleSidebar,
  onNavigate,
}) => {
  const [showUserMenu, setShowUserMenu] = useState(false);
  const { logout } = useAuth();
  const menuRef = useClickOutside(showUserMenu, () => setShowUserMenu(false));

  const getUserInitials = (): string => {
    if (!user) return 'U';
    const nom = user.nom || '';
    const prenom = user.prenom || '';
    return (prenom.charAt(0) + nom.charAt(0)).toUpperCase() || 'U';
  };

  const handleLogout = () => {
   logout();
    onNavigate('/login');
  };

  return (
    <header className="main-header">
      <div className="header-left">
        <button className="toggle-btn" onClick={onToggleSidebar}>
          <span className="toggle-icon">
            {isSidebarCollapsed ? '☰' : '☰'}
          </span>
        </button>
        <h2 className="page-title">
          {/* Le titre sera défini par la page via le composant parent */}
        </h2>
      </div>

      <div className="header-right">
        {/* Notifications */}
        <Notifications />

        <div ref={menuRef}>
        {/* Profil utilisateur */}
        <div 
          className="user-profile" 
          onClick={() => setShowUserMenu(!showUserMenu)}
        >
          <div className="profile-avatar">
            {getUserInitials()}
          </div>
        </div>

        {/* Menu utilisateur (dropdown) */}
        {showUserMenu && (
          <div className="user-dropdown">
            <div className="dropdown-item">
              <span>👤</span>
              <span>{user?.prenom} {user?.nom}</span>
            </div>
            <div className="dropdown-divider" />
            <div className="dropdown-item" onClick={() => {
              setShowUserMenu(false);
              onNavigate('/profile');
            }}>
              <span>⚙️</span>
              <span>Profil</span>
            </div>
            <div className="dropdown-item" onClick={handleLogout}>
              <span>🚪</span>
              <span>Déconnexion</span>
            </div>
          </div>
        )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;