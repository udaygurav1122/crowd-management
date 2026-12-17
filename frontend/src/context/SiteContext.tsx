import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { getSites } from '../services/sitesService';
import { extractApiError } from '../services/api';
import { Site } from '../types';
import { useAuth } from './AuthContext';

interface SiteContextValue {
  sites: Site[];
  selectedSite: Site | null;
  selectedSiteId: string;
  setSelectedSiteId: (siteId: string) => void;
  loadingSites: boolean;
  sitesError: string | null;
  refreshSites: () => Promise<void>;
}

const SELECTED_SITE_KEY = 'kloudspot_selected_site_id';
const SITES_CACHE_KEY = 'kloudspot_sites_cache';

function readCachedSites(): Site[] {
  try {
    const raw = localStorage.getItem(SITES_CACHE_KEY);
    return raw ? (JSON.parse(raw) as Site[]) : [];
  } catch {
    return [];
  }
}

const SiteContext = createContext<SiteContextValue | undefined>(undefined);

export const SiteProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [sites, setSites] = useState<Site[]>(() => readCachedSites());
  const [selectedSiteId, setSelectedSiteIdState] = useState<string>(
    () => localStorage.getItem(SELECTED_SITE_KEY) || readCachedSites()[0]?.siteId || ''
  );
  const [loadingSites, setLoadingSites] = useState<boolean>(false);
  const [sitesError, setSitesError] = useState<string | null>(null);

  const setSelectedSiteId = useCallback((siteId: string) => {
    setSelectedSiteIdState(siteId);
    if (siteId) {
      localStorage.setItem(SELECTED_SITE_KEY, siteId);
    } else {
      localStorage.removeItem(SELECTED_SITE_KEY);
    }
  }, []);

  const refreshSites = useCallback(async () => {
    if (!isAuthenticated) {
      return;
    }
    const hasCachedSites = readCachedSites().length > 0;
    if (!hasCachedSites) {
      setLoadingSites(true);
    }
    setSitesError(null);
    try {
      const list = await getSites();
      setSites(list);
      localStorage.setItem(SITES_CACHE_KEY, JSON.stringify(list));
      if (list.length > 0) {
        const stored = localStorage.getItem(SELECTED_SITE_KEY);
        const matched = list.find((s) => s.siteId === stored);
        setSelectedSiteId(matched ? matched.siteId : list[0].siteId);
      }
    } catch (err) {
      if (!hasCachedSites) {
        setSitesError(extractApiError(err, 'Failed to load sites.'));
      }
    } finally {
      setLoadingSites(false);
    }
  }, [isAuthenticated, setSelectedSiteId]);

  useEffect(() => {
    if (isAuthenticated) {
      void refreshSites();
    } else {
      setSitesError(null);
    }
  }, [isAuthenticated, refreshSites]);

  const selectedSite = sites.find((s) => s.siteId === selectedSiteId) || null;

  return (
    <SiteContext.Provider
      value={{
        sites,
        selectedSite,
        selectedSiteId,
        setSelectedSiteId,
        loadingSites,
        sitesError,
        refreshSites,
      }}
    >
      {children}
    </SiteContext.Provider>
  );
};

export function useSite(): SiteContextValue {
  const ctx = useContext(SiteContext);
  if (!ctx) {
    throw new Error('useSite must be used within a SiteProvider');
  }
  return ctx;
}
