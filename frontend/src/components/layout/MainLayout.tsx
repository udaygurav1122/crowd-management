import React, { useCallback, useEffect, useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useSite } from '../../context/SiteContext';
import { useSocket } from '../../hooks/useSocket';
import { getEntryExitRecords } from '../../services/entriesService';
import { LiveOccupancyPayload } from '../../types';
import { getCachedData, getOrCreateInflight, setCachedData } from '../../utils/dataCache';
import { formatDateInput, getDayUtcRange } from '../../utils/dateUtils';
import { Header } from './Header';
import { Sidebar } from './Sidebar';

export interface MainLayoutOutletContext {
  latestLiveOccupancy: LiveOccupancyPayload | null;
}

export const MainLayout: React.FC = () => {
  const { logout } = useAuth();
  const { selectedSite, selectedSiteId } = useSite();
  const navigate = useNavigate();

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [latestLiveOccupancy, setLatestLiveOccupancy] =
    useState<LiveOccupancyPayload | null>(null);

  // Prefetch only page 1 of the active site's entries after a short delay so we don't saturate the server.
  useEffect(() => {
    if (!selectedSiteId) return;
    const today = formatDateInput(new Date());
    const entriesKey = `entries:${selectedSiteId}:${today}:1`;
    if (getCachedData(entriesKey)) return;

    const timer = window.setTimeout(() => {
      const { fromUtc, toUtc } = getDayUtcRange(today, selectedSite?.timezone);
      void getOrCreateInflight(entriesKey, () =>
        getEntryExitRecords({
          siteId: selectedSiteId,
          fromUtc,
          toUtc,
          pageNumber: 1,
          pageSize: 10,
        })
      )
        .then((res) => {
          setCachedData(entriesKey, res);
        })
        .catch(() => {
          // Ignore background prefetch errors
        });
    }, 4000);

    return () => {
      window.clearTimeout(timer);
    };
  }, [selectedSiteId, selectedSite?.timezone]);

  const handleLiveOccupancyUpdate = useCallback((payload: LiveOccupancyPayload) => {
    setLatestLiveOccupancy(payload);
  }, []);

  const { alerts, unreadCount, markAllRead, clearAlerts } = useSocket(
    handleLiveOccupancyUpdate
  );

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="ks-app-shell">
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        onLogout={handleLogout}
      />

      <div className={`ks-main-wrapper ${sidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
        <Header
          onOpenMobileSidebar={() => setMobileOpen(true)}
          alerts={alerts}
          unreadCount={unreadCount}
          onMarkAllRead={markAllRead}
          onClearAlerts={clearAlerts}
          onLogout={handleLogout}
        />

        <main className="ks-content">
          <Outlet context={{ latestLiveOccupancy } satisfies MainLayoutOutletContext} />
        </main>
      </div>
    </div>
  );
};
