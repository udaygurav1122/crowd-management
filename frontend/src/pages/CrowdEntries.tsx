import React, { useCallback, useEffect, useRef, useState } from 'react';
import { DateSelector } from '../components/common/DateSelector';
import { ErrorState } from '../components/common/ErrorState';
import { Loader } from '../components/common/Loader';
import { EntriesPagination } from '../components/entries/EntriesPagination';
import { EntriesTable } from '../components/entries/EntriesTable';
import { useLanguage } from '../context/LanguageContext';
import { useSite } from '../context/SiteContext';
import { extractApiError } from '../services/api';
import { getEntryExitRecords } from '../services/entriesService';
import { EntryExitRecord, EntryExitResponse } from '../types';
import { formatDateInput, getDayUtcRange } from '../utils/dateUtils';
import { getCachedData, getOrCreateInflight, setCachedData } from '../utils/dataCache';

const PAGE_SIZE = 10;

export const CrowdEntries: React.FC = () => {
  const { t } = useLanguage();
  const { selectedSite, selectedSiteId, loadingSites, sitesError, refreshSites } = useSite();
  const siteTimeZone = selectedSite?.timezone;

  const [selectedDate, setSelectedDate] = useState<string>(() =>
    formatDateInput(new Date())
  );
  const [pageNumber, setPageNumber] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [totalRecords, setTotalRecords] = useState<number>(0);
  const [records, setRecords] = useState<EntryExitRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const requestSeqRef = useRef(0);

  const loadEntries = useCallback(
    async (targetPage: number) => {
      if (!selectedSiteId) return;

      const reqId = ++requestSeqRef.current;
      const isStale = () => requestSeqRef.current !== reqId;

      const cacheKey = `entries:${selectedSiteId}:${selectedDate}:${targetPage}`;
      const cached = getCachedData<EntryExitResponse>(cacheKey);

      if (cached) {
        setRecords(Array.isArray(cached.records) ? cached.records : []);
        setTotalPages(Math.max(1, cached.totalPages || 1));
        setTotalRecords(cached.totalRecords || 0);
        setPageNumber(cached.pageNumber || targetPage);
        setLoading(false);
      } else {
        setRecords([]);
        setLoading(true);
      }

      setError(null);
      const { fromUtc, toUtc } = getDayUtcRange(selectedDate, siteTimeZone);

      try {
        const res = await getOrCreateInflight(cacheKey, () =>
          getEntryExitRecords({
            siteId: selectedSiteId,
            fromUtc,
            toUtc,
            pageNumber: targetPage,
            pageSize: PAGE_SIZE,
          })
        );

        setCachedData(cacheKey, res);
        if (!isStale()) {
          setRecords(Array.isArray(res.records) ? res.records : []);
          setTotalPages(Math.max(1, res.totalPages || 1));
          setTotalRecords(res.totalRecords || 0);
          setPageNumber(res.pageNumber || targetPage);
        }

        // Prefetch the next page in the background so clicking Next / page N+1 opens instantly.
        const nextPage = targetPage + 1;
        const resolvedTotalPages = Math.max(1, res.totalPages || 1);
        if (nextPage <= resolvedTotalPages) {
          const nextKey = `entries:${selectedSiteId}:${selectedDate}:${nextPage}`;
          if (!getCachedData(nextKey)) {
            void getOrCreateInflight(nextKey, () =>
              getEntryExitRecords({
                siteId: selectedSiteId,
                fromUtc,
                toUtc,
                pageNumber: nextPage,
                pageSize: PAGE_SIZE,
              })
            )
              .then((nextRes) => {
                setCachedData(nextKey, nextRes);
              })
              .catch(() => {
                // Ignore background prefetch errors
              });
          }
        }
      } catch (err) {
        if (!cached && !isStale()) {
          setError(extractApiError(err, 'Failed to load crowd entry records.'));
        }
      } finally {
        if (!isStale()) {
          setLoading(false);
        }
      }
    },
    [selectedSiteId, selectedDate, siteTimeZone]
  );

  useEffect(() => {
    setPageNumber(1);
    void loadEntries(1);
  }, [selectedSiteId, selectedDate, loadEntries]);

  const handlePageChange = (nextPage: number) => {
    if (nextPage < 1 || nextPage > totalPages || nextPage === pageNumber) return;
    setPageNumber(nextPage);
    void loadEntries(nextPage);
  };

  if (loadingSites) {
    return <Loader message="Loading sites..." minHeight="320px" />;
  }

  if (sitesError) {
    return <ErrorState message={sitesError} onRetry={refreshSites} />;
  }

  return (
    <div>
      <div className="ks-page-header">
        <div>
          <h1 className="ks-page-title">{t('overview')}</h1>
          {totalRecords > 0 && (
            <div className="text-secondary small mt-1">
              {t('showingPage')} {pageNumber} {t('of')} {totalPages} ({totalRecords.toLocaleString()}{' '}
              {t('totalRecords')})
            </div>
          )}
        </div>
        <DateSelector value={selectedDate} onChange={setSelectedDate} />
      </div>

      {error ? (
        <ErrorState message={error} onRetry={() => loadEntries(pageNumber)} />
      ) : (
        <>
          <EntriesTable records={records} loading={loading} />
          <EntriesPagination
            currentPage={pageNumber}
            totalPages={totalPages}
            disabled={loading}
            onPageChange={handlePageChange}
          />
        </>
      )}
    </div>
  );
};
