import React, { useState } from 'react';
import { Bell, ChevronDown, MapPin, Menu } from 'lucide-react';
import { Dropdown } from 'react-bootstrap';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { useSite } from '../../context/SiteContext';
import { AlertItem } from '../../types';
import { getInitials } from '../../utils/formatters';
import { AlertsDrawer } from './AlertsDrawer';

interface HeaderProps {
  onOpenMobileSidebar: () => void;
  alerts: AlertItem[];
  unreadCount: number;
  onMarkAllRead: () => void;
  onClearAlerts: () => void;
  onLogout: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenMobileSidebar,
  alerts,
  unreadCount,
  onMarkAllRead,
  onClearAlerts,
  onLogout,
}) => {
  const { user } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const { sites, selectedSiteId, setSelectedSiteId, loadingSites } = useSite();
  const [alertsOpen, setAlertsOpen] = useState(false);

  const handleOpenAlerts = () => {
    setAlertsOpen(true);
    if (unreadCount > 0) {
      onMarkAllRead();
    }
  };

  const displayName = user?.name || user?.email || 'User';

  return (
    <header className="ks-header">
      <div className="ks-header-left">
        <button
          type="button"
          className="btn btn-link p-1 d-lg-none text-dark"
          onClick={onOpenMobileSidebar}
          aria-label="Open navigation menu"
        >
          <Menu size={22} />
        </button>

        <span className="ks-header-title">{t('crowdSolutions')}</span>
        <span className="ks-header-divider d-none d-sm-inline-block" />

        <div className="ks-site-select-wrap">
          <MapPin size={15} className="ks-site-select-icon" />
          <select
            className="ks-site-select"
            value={selectedSiteId}
            onChange={(e) => setSelectedSiteId(e.target.value)}
            disabled={loadingSites || sites.length === 0}
            aria-label="Select site"
          >
            {loadingSites ? (
              <option value="">Loading sites...</option>
            ) : sites.length === 0 ? (
              <option value="">No sites available</option>
            ) : (
              sites.map((site) => (
                <option key={site.siteId} value={site.siteId}>
                  {site.name}
                </option>
              ))
            )}
          </select>
          <ChevronDown size={15} className="ks-site-chevron" />
        </div>
      </div>

      <div className="ks-header-right">
        <div className="ks-lang-pill d-none d-sm-inline-flex" role="group" aria-label="Language">
          <button
            type="button"
            className={`ks-lang-btn ${language === 'en' ? 'active' : ''}`}
            onClick={() => setLanguage('en')}
            title="English"
          >
            En
          </button>
          <button
            type="button"
            className={`ks-lang-btn ${language === 'ar' ? 'active' : ''}`}
            onClick={() => setLanguage('ar')}
            title="Arabic (العربية)"
          >
            ع
          </button>
        </div>

        <button
          type="button"
          className="ks-notif-btn"
          onClick={handleOpenAlerts}
          aria-label="Open alerts sidebar"
        >
          <Bell size={20} strokeWidth={1.8} />
          {unreadCount > 0 && <span className="ks-notif-badge" />}
        </button>

        <AlertsDrawer
          show={alertsOpen}
          onClose={() => setAlertsOpen(false)}
          alerts={alerts}
          onClearAlerts={onClearAlerts}
        />

        <Dropdown align="end">
          <Dropdown.Toggle
            as="button"
            type="button"
            className="border-0 bg-transparent p-0"
            aria-label="User profile"
          >
            <span className="ks-avatar-circle">{getInitials(displayName)}</span>
          </Dropdown.Toggle>
          <Dropdown.Menu className="shadow-sm">
            <div className="px-3 py-2 border-bottom">
              <div className="fw-semibold small">{displayName}</div>
              {user?.email && (
                <div className="text-secondary" style={{ fontSize: '0.75rem' }}>
                  {user.email}
                </div>
              )}
            </div>
            <Dropdown.Item onClick={onLogout} className="small text-danger">
              {t('logout')}
            </Dropdown.Item>
          </Dropdown.Menu>
        </Dropdown>
      </div>
    </header>
  );
};
