// src/components/layout/DashboardLayout/DashboardLayout.tsx
import React, { useState, useEffect, useCallback } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Sidebar from '../Sidebar/Sidebar';
import Navbar from '../Navbar/Navbar';
import './DashboardLayout.css';

export interface MenuItem {
  path: string;
  icon: string;
  label: string;
  roles: string[];
}

// ✅ AJOUTER children dans les props
interface DashboardLayoutProps {
  children?: React.ReactNode;
}

const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children }) => {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [currentRoute, setCurrentRoute] = useState('');

  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems: MenuItem[] = [
    {
      path: '/dashboard',
      icon: '📊',
      label: 'Tableau de bord',
      roles: ['client', 'administrateur'],
    },
    {
      path: '/fleet',
      icon: '🛴',
      label: 'Gestion de la flotte',
      roles: ['administrateur'],
    },
    {
      path: '/users',
      icon: '👥',
      label: 'Utilisateurs',
      roles: ['administrateur'],
    },
    {
      path: '/locations',
      icon: '🏃',
      label: 'Locations',
      roles: ['client', 'administrateur'],
    },
    {
      path: '/payments',
      icon: '💳',
      label: 'Paiements',
      roles: ['client', 'administrateur'],
    },
    {
      path: '/settings',
      icon: '⚙️',
      label: 'Paramètres',
      roles: ['administrateur'],
    },
  ];

  const checkScreenSize = useCallback(() => {
    const mobile = window.innerWidth < 768;
    setIsMobile(mobile);
    if (mobile) {
      setIsSidebarCollapsed(true);
      setIsMobileSidebarOpen(false);
    }
  }, []);

  useEffect(() => {
    setCurrentRoute(location.pathname);
  }, [location]);

  useEffect(() => {
    checkScreenSize();
    window.addEventListener('resize', checkScreenSize);
    return () => window.removeEventListener('resize', checkScreenSize);
  }, [checkScreenSize]);

  const toggleSidebar = () => {
    if (isMobile) {
      setIsMobileSidebarOpen(!isMobileSidebarOpen);
    } else {
      setIsSidebarCollapsed(!isSidebarCollapsed);
    }
  };

  const closeMobileSidebar = () => {
    if (isMobile) {
      setIsMobileSidebarOpen(false);
    }
  };

  const navigateTo = (path: string) => {
    if (path === currentRoute) return;
    navigate(path);
    closeMobileSidebar();
  };

  const isRouteActive = (path: string): boolean => {
    if (path === '/dashboard') {
      return currentRoute === '/dashboard' || currentRoute === '/';
    }
    return currentRoute === path || currentRoute.startsWith(path + '/');
  };

  const hasRole = (roles: string[]): boolean => {
    if (!user) return false;
    return roles.includes(user.role || '');
  };

  return (
    <div className={`dashboard-layout ${isSidebarCollapsed ? 'collapsed' : ''}`}>
      <Sidebar
        isCollapsed={isSidebarCollapsed}
        isMobileOpen={isMobileSidebarOpen}
        isMobile={isMobile}
        menuItems={menuItems}
        currentRoute={currentRoute}
        user={user}
        onNavigate={navigateTo}
        onToggle={toggleSidebar}
        onCloseMobile={closeMobileSidebar}
        isRouteActive={isRouteActive}
        hasRole={hasRole}
      />

      {isMobile && isMobileSidebarOpen && (
        <div className="sidebar-overlay" onClick={toggleSidebar} />
      )}

      <main className="main-content">
        <Navbar
          isSidebarCollapsed={isSidebarCollapsed}
          isMobile={isMobile}
          user={user}
          onToggleSidebar={toggleSidebar}
          onNavigate={navigateTo}
        />

        <div className="page-content">
          {children ? children : <Outlet />}
          {/* 
            👆 On affiche children si présent (pour la version avec Layout),
            sinon on affiche Outlet (pour la version avec routes imbriquées)
          */}
        </div>
      </main>
    </div>
  );
};

export default DashboardLayout;