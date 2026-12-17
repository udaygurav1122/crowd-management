import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Menu, Power } from 'lucide-react';
import { Offcanvas } from 'react-bootstrap';
import { useLanguage } from '../../context/LanguageContext';
import { KloudspotLogo, NetworkPatternSvg } from '../common/KloudspotLogo';

const CrowdEntriesIcon: React.FC<{ size?: number }> = ({ size = 18 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <rect x="3.5" y="3.5" width="17" height="17" rx="3" />
    <path d="M8.5 8.5L15.5 15.5" />
    <path d="M12 8.5H8.5V12" />
    <path d="M15.5 12V15.5H12" />
  </svg>
);

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onLogout: () => void;
}

const SidebarContent: React.FC<{
  collapsed: boolean;
  onToggleCollapse?: () => void;
  onNavigate?: () => void;
  onLogout: () => void;
  isMobile?: boolean;
}> = ({ collapsed, onToggleCollapse, onNavigate, onLogout, isMobile = false }) => {
  const { t } = useLanguage();
  return (
    <div
      className="d-flex flex-column justify-content-between h-100 position-relative"
      style={{
        background:
          'linear-gradient(180deg, #1d2626 0%, #153a38 28%, #0c524e 65%, #0b413e 100%)',
        color: '#ffffff',
      }}
    >
      <NetworkPatternSvg className="ks-sidebar-network" />

      <div className="ks-sidebar-top">
        <div className="ks-sidebar-brand">
          {!collapsed && <KloudspotLogo height={26} />}
          {!isMobile && onToggleCollapse && (
            <button
              type="button"
              className="ks-collapse-btn"
              onClick={onToggleCollapse}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              <Menu size={20} />
            </button>
          )}
        </div>

        <nav className="ks-nav-list" aria-label="Primary navigation">
          <NavLink
            to="/overview"
            onClick={onNavigate}
            className={({ isActive }) => `ks-nav-item ${isActive ? 'active' : ''}`}
            title={t('overview')}
          >
            <Home size={18} />
            {!collapsed && <span>{t('overview')}</span>}
          </NavLink>

          <NavLink
            to="/entries"
            onClick={onNavigate}
            className={({ isActive }) => `ks-nav-item ${isActive ? 'active' : ''}`}
            title={t('crowdEntries')}
          >
            <CrowdEntriesIcon size={18} />
            {!collapsed && <span>{t('crowdEntries')}</span>}
          </NavLink>
        </nav>
      </div>

      <div className="ks-sidebar-footer">
        <button
          type="button"
          className="ks-logout-btn"
          onClick={onLogout}
          title={t('logout')}
        >
          <Power size={18} />
          {!collapsed && <span>{t('logout')}</span>}
        </button>
      </div>
    </div>
  );
};

export const Sidebar: React.FC<SidebarProps> = ({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  onLogout,
}) => {
  return (
    <>
      <aside className={`ks-sidebar ${collapsed ? 'collapsed' : ''}`}>
        <SidebarContent
          collapsed={collapsed}
          onToggleCollapse={onToggleCollapse}
          onLogout={onLogout}
        />
      </aside>

      <Offcanvas
        show={mobileOpen}
        onHide={onCloseMobile}
        placement="start"
        style={{ width: 240, border: 'none' }}
      >
        <SidebarContent
          collapsed={false}
          onNavigate={onCloseMobile}
          onLogout={() => {
            onCloseMobile();
            onLogout();
          }}
          isMobile
        />
      </Offcanvas>
    </>
  );
};
