import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Col, Row } from 'react-bootstrap';
import { useOutletContext } from 'react-router-dom';
import { DateSelector } from '../components/common/DateSelector';
import { ErrorState } from '../components/common/ErrorState';
import { Loader } from '../components/common/Loader';
import { DemographicsDonut } from '../components/dashboard/DemographicsDonut';
import { DemographicsTimeline } from '../components/dashboard/DemographicsTimeline';
import { MetricCard } from '../components/dashboard/MetricCard';
import { OccupancyChart } from '../components/dashboard/OccupancyChart';
import { MainLayoutOutletContext } from '../components/layout/MainLayout';
import { useLanguage } from '../context/LanguageContext';
import { useSite } from '../context/SiteContext';
import {
  getDemographicsSeries,
  getDwellTime,
  getFootfall,
  getOccupancySeries,
} from '../services/analyticsService';
import { extractApiError } from '../services/api';
import { DemographicsPoint, OccupancyPoint } from '../types';
import {
  formatDateInput,
  formatHourLabel,
  getDayUtcRange,
  getPreviousDayDateString,
  isTodayDateString,
} from '../utils/dateUtils';
import { getCachedData, setCachedData } from '../utils/dataCache';
import {
  calculatePercentDelta,
  formatDwellDuration,
  formatNumber,
} from '../utils/formatters';

interface DashboardSnapshot {
  footfall: number | null;
  prevFootfall: number | null;
  avgDwellMinutes: number | null;
  prevAvgDwellMinutes: number | null;
  occupancySeries: OccupancyPoint[];
  prevOccupancyLatest: number | null;
  demographicsSeries: DemographicsPoint[];
}

export const Dashboard: React.FC = () => {
  const { t } = useLanguage();
  const { selectedSite, selectedSiteId, loadingSites, sitesError, refreshSites } = useSite();
  const { latestLiveOccupancy } = useOutletContext<MainLayoutOutletContext>();
  const siteTimeZone = selectedSite?.timezone;

  const [selectedDate, setSelectedDate] = useState<string>(() =>
    formatDateInput(new Date())
  );
  const [error, setError] = useState<string | null>(null);

  const [footfall, setFootfall] = useState<number | null>(null);
  const [prevFootfall, setPrevFootfall] = useState<number | null>(null);

  const [avgDwellMinutes, setAvgDwellMinutes] = useState<number | null>(null);
  const [prevAvgDwellMinutes, setPrevAvgDwellMinutes] = useState<number | null>(null);

  const [occupancySeries, setOccupancySeries] = useState<OccupancyPoint[]>([]);
  const [prevOccupancyLatest, setPrevOccupancyLatest] = useState<number | null>(null);
  const [liveOccupancyOverride, setLiveOccupancyOverride] = useState<number | null>(null);

  const [demographicsSeries, setDemographicsSeries] = useState<DemographicsPoint[]>([]);

  const requestSeqRef = useRef(0);
  const lastLiveRefreshRef = useRef(0);
  const isViewingToday = isTodayDateString(selectedDate);

  const loadDashboardData = useCallback(async () => {
    if (!selectedSiteId) return;

    const reqId = ++requestSeqRef.current;
    const isStale = () => requestSeqRef.current !== reqId;

    const cacheKey = `dashboard:${selectedSiteId}:${selectedDate}`;
    const cached = getCachedData<DashboardSnapshot>(cacheKey);

    if (cached) {
      setFootfall(cached.footfall);
      setPrevFootfall(cached.prevFootfall);
      setAvgDwellMinutes(cached.avgDwellMinutes);
      setPrevAvgDwellMinutes(cached.prevAvgDwellMinutes);
      setOccupancySeries(cached.occupancySeries);
      setPrevOccupancyLatest(cached.prevOccupancyLatest);
      setDemographicsSeries(cached.demographicsSeries);
    } else {
      setFootfall(null);
      setPrevFootfall(null);
      setAvgDwellMinutes(null);
      setPrevAvgDwellMinutes(null);
      setOccupancySeries([]);
      setPrevOccupancyLatest(null);
      setDemographicsSeries([]);
    }

    setError(null);
    setLiveOccupancyOverride(null);

    const currentRange = getDayUtcRange(selectedDate, siteTimeZone);
    const prevDate = getPreviousDayDateString(selectedDate);
    const prevRange = getDayUtcRange(prevDate, siteTimeZone);

    try {
      const footfallPromise = getFootfall({ siteId: selectedSiteId, ...currentRange }).then(
        (res) => {
          const val = res?.footfall ?? null;
          if (!isStale()) setFootfall(val);
          return val;
        }
      );

      const dwellPromise = getDwellTime({ siteId: selectedSiteId, ...currentRange }).then(
        (res) => {
          const val = res?.avgDwellMinutes ?? null;
          if (!isStale()) setAvgDwellMinutes(val);
          return val;
        }
      );

      const occupancyPromise = getOccupancySeries({
        siteId: selectedSiteId,
        ...currentRange,
      }).then((res) => {
        if (!isStale()) setOccupancySeries(res);
        return res;
      });

      const demographicsPromise = getDemographicsSeries({
        siteId: selectedSiteId,
        ...currentRange,
      }).then((res) => {
        if (!isStale()) setDemographicsSeries(res);
        return res;
      });

      const [nextFootfall, nextDwell, occupancyRes, demographicsRes] = await Promise.all([
        footfallPromise,
        dwellPromise,
        occupancyPromise,
        demographicsPromise,
      ]);

      // Cache yesterday's historical comparison for 5 minutes to avoid redundant heavy queries.
      const prevCacheKey = `dashboard:prev:${selectedSiteId}:${prevDate}`;
      let prevSnapshot = getCachedData<{
        prevFootfall: number | null;
        prevAvgDwellMinutes: number | null;
        prevOccupancyLatest: number | null;
      }>(prevCacheKey, 300_000);

      if (!prevSnapshot) {
        const [prevFootfallRes, prevDwellRes, prevOccupancyRes] = await Promise.all([
          getFootfall({ siteId: selectedSiteId, ...prevRange }).catch(() => null),
          getDwellTime({ siteId: selectedSiteId, ...prevRange }).catch(() => null),
          getOccupancySeries({ siteId: selectedSiteId, ...prevRange }).catch(() => null),
        ]);

        prevSnapshot = {
          prevFootfall: prevFootfallRes?.footfall ?? null,
          prevAvgDwellMinutes: prevDwellRes?.avgDwellMinutes ?? null,
          prevOccupancyLatest:
            prevOccupancyRes && prevOccupancyRes.length > 0
              ? prevOccupancyRes[prevOccupancyRes.length - 1].occupancy
              : null,
        };
        setCachedData(prevCacheKey, prevSnapshot);
      }

      if (!isStale()) {
        setPrevFootfall(prevSnapshot.prevFootfall);
        setPrevAvgDwellMinutes(prevSnapshot.prevAvgDwellMinutes);
        setPrevOccupancyLatest(prevSnapshot.prevOccupancyLatest);
      }

      setCachedData<DashboardSnapshot>(cacheKey, {
        footfall: nextFootfall,
        prevFootfall: prevSnapshot.prevFootfall,
        avgDwellMinutes: nextDwell,
        prevAvgDwellMinutes: prevSnapshot.prevAvgDwellMinutes,
        occupancySeries: occupancyRes,
        prevOccupancyLatest: prevSnapshot.prevOccupancyLatest,
        demographicsSeries: demographicsRes,
      });
    } catch (err) {
      if (!cached && !isStale()) {
        setError(extractApiError(err, 'Failed to load dashboard analytics.'));
      }
    }
  }, [selectedSiteId, selectedDate, siteTimeZone]);

  useEffect(() => {
    void loadDashboardData();
  }, [loadDashboardData]);

  // Apply real-time Socket.IO live_occupancy updates to KPI and charts when viewing Today.
  useEffect(() => {
    if (!latestLiveOccupancy || !isViewingToday || !selectedSiteId) return;
    if (latestLiveOccupancy.siteId && latestLiveOccupancy.siteId !== selectedSiteId) {
      return;
    }

    const incomingValue =
      latestLiveOccupancy.siteOccupancy ??
      latestLiveOccupancy.liveOccupancy ??
      latestLiveOccupancy.occupancy ??
      latestLiveOccupancy.count;

    const rawTs = latestLiveOccupancy.utc ?? latestLiveOccupancy.timestamp;
    const eventUtc =
      typeof rawTs === 'number' && Number.isFinite(rawTs)
        ? rawTs
        : typeof rawTs === 'string' && Number.isFinite(Date.parse(rawTs))
        ? Date.parse(rawTs)
        : Date.now();
    const liveTimeLabel = formatHourLabel(eventUtc);

    if (typeof incomingValue === 'number' && Number.isFinite(incomingValue)) {
      const rounded = Math.round(incomingValue);
      setLiveOccupancyOverride(rounded);
      setOccupancySeries((prev) => {
        const nextPoint: OccupancyPoint = {
          utc: eventUtc,
          timeLabel: liveTimeLabel,
          occupancy: rounded,
        };
        if (prev.length === 0) {
          return [nextPoint];
        }
        // Keep only buckets up to the current event time, then update or append the live point.
        const upToNow = prev.filter((pt) => pt.utc === 0 || pt.utc <= eventUtc);
        const base = upToNow.length > 0 ? upToNow : [...prev];
        const last = base[base.length - 1];
        if (last.timeLabel === liveTimeLabel) {
          base[base.length - 1] = { ...last, utc: eventUtc, occupancy: rounded };
          return base;
        }
        return [...base, nextPoint];
      });
    }

    const liveMale = latestLiveOccupancy.male ?? latestLiveOccupancy.males;
    const liveFemale = latestLiveOccupancy.female ?? latestLiveOccupancy.females;
    if (
      typeof liveMale === 'number' &&
      Number.isFinite(liveMale) &&
      typeof liveFemale === 'number' &&
      Number.isFinite(liveFemale)
    ) {
      setDemographicsSeries((prev) => {
        const nextDemo: DemographicsPoint = {
          utc: eventUtc,
          timeLabel: liveTimeLabel,
          male: Math.round(liveMale),
          female: Math.round(liveFemale),
        };
        if (prev.length === 0) return [nextDemo];
        const last = prev[prev.length - 1];
        if (last.timeLabel === liveTimeLabel) {
          const updated = [...prev];
          updated[updated.length - 1] = nextDemo;
          return updated;
        }
        return [...prev, nextDemo];
      });
    } else {
      // Refresh demographics and footfall at most once every 30s when live events arrive.
      const now = Date.now();
      if (now - lastLiveRefreshRef.current >= 30_000) {
        lastLiveRefreshRef.current = now;
        const currentRange = getDayUtcRange(selectedDate, siteTimeZone);
        void getDemographicsSeries({ siteId: selectedSiteId, ...currentRange })
          .then((res) => {
            if (res.length > 0) setDemographicsSeries(res);
          })
          .catch(() => {});
        void getFootfall({ siteId: selectedSiteId, ...currentRange })
          .then((res) => {
            if (typeof res?.footfall === 'number') setFootfall(res.footfall);
          })
          .catch(() => {});
      }
    }
  }, [latestLiveOccupancy, isViewingToday, selectedSiteId, selectedDate, siteTimeZone]);

  const currentOccupancy = useMemo(() => {
    if (liveOccupancyOverride !== null) {
      return liveOccupancyOverride;
    }
    if (occupancySeries.length > 0) {
      const nowMs = Date.now();
      if (isViewingToday) {
        for (let i = occupancySeries.length - 1; i >= 0; i -= 1) {
          if (occupancySeries[i].utc === 0 || occupancySeries[i].utc <= nowMs) {
            return occupancySeries[i].occupancy;
          }
        }
      }
      return occupancySeries[occupancySeries.length - 1].occupancy;
    }
    return null;
  }, [liveOccupancyOverride, occupancySeries, isViewingToday]);

  const { totalMale, totalFemale } = useMemo(() => {
    return demographicsSeries.reduce(
      (acc, pt) => ({
        totalMale: acc.totalMale + pt.male,
        totalFemale: acc.totalFemale + pt.female,
      }),
      { totalMale: 0, totalFemale: 0 }
    );
  }, [demographicsSeries]);

  if (loadingSites) {
    return <Loader message="Loading sites..." minHeight="320px" />;
  }

  if (sitesError) {
    return <ErrorState message={sitesError} onRetry={refreshSites} />;
  }

  return (
    <div>
      <div className="ks-page-header">
        <h1 className="ks-page-title">{t('overview')}</h1>
        <DateSelector value={selectedDate} onChange={setSelectedDate} />
      </div>

      {error ? (
        <ErrorState message={error} onRetry={loadDashboardData} />
      ) : (
        <>
          <section className="mb-4">
            <div className="ks-section-title">{t('occupancy')}</div>
            <div className="ks-kpi-row">
              <Row className="g-0">
                <Col xs={12} md={4}>
                  <MetricCard
                    title={t('liveOccupancy')}
                    value={formatNumber(currentOccupancy)}
                    isLive={isViewingToday && currentOccupancy !== null}
                    delta={calculatePercentDelta(currentOccupancy, prevOccupancyLatest)}
                  />
                </Col>
                <Col xs={12} md={4}>
                  <MetricCard
                    title={t('todaysFootfall')}
                    value={formatNumber(footfall)}
                    delta={calculatePercentDelta(footfall, prevFootfall)}
                  />
                </Col>
                <Col xs={12} md={4}>
                  <MetricCard
                    title={t('avgDwellTime')}
                    value={formatDwellDuration(avgDwellMinutes)}
                    delta={calculatePercentDelta(avgDwellMinutes, prevAvgDwellMinutes)}
                  />
                </Col>
              </Row>
            </div>
          </section>

          <OccupancyChart
            data={occupancySeries}
            showLiveMarker={isViewingToday && currentOccupancy !== null}
          />

          <section>
            <div className="ks-section-title">{t('demographics')}</div>
            <Row className="g-3">
              <Col xs={12} lg={4}>
                <DemographicsDonut maleCount={totalMale} femaleCount={totalFemale} />
              </Col>
              <Col xs={12} lg={8}>
                <DemographicsTimeline data={demographicsSeries} />
              </Col>
            </Row>
          </section>
        </>
      )}
    </div>
  );
};
