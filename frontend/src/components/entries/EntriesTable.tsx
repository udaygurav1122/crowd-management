import React from 'react';
import { Spinner, Table } from 'react-bootstrap';
import { useLanguage } from '../../context/LanguageContext';
import { EntryExitRecord } from '../../types';
import {
  formatTableDwell,
  formatTimeOnly,
  getInitials,
} from '../../utils/formatters';
import { EmptyState } from '../common/EmptyState';

interface EntriesTableProps {
  records: EntryExitRecord[];
  loading: boolean;
}

function formatSex(record: EntryExitRecord): string {
  const raw = record.gender || record.sex;
  if (!raw) return '--';
  const lower = raw.trim().toLowerCase();
  return lower.charAt(0).toUpperCase() + lower.slice(1);
}

export const EntriesTable: React.FC<EntriesTableProps> = ({ records, loading }) => {
  const { t } = useLanguage();
  if (!loading && records.length === 0) {
    return (
      <div className="ks-table-card">
        <EmptyState
          title="No visitor entries found"
          description="No entry/exit sessions were recorded for the selected site and date."
        />
      </div>
    );
  }

  return (
    <div className="ks-table-card position-relative">
      {loading && (
        <div
          className="position-absolute top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center"
          style={{ backgroundColor: 'rgba(255, 255, 255, 0.65)', zIndex: 5 }}
        >
          <Spinner animation="border" size="sm" style={{ color: '#007F7A' }} />
        </div>
      )}

      <div className="table-responsive">
        <Table className="ks-entries-table" hover>
          <thead>
            <tr>
              <th>{t('name')}</th>
              <th>{t('sex')}</th>
              <th>{t('entry')}</th>
              <th>{t('exit')}</th>
              <th>{t('dwellTime')}</th>
            </tr>
          </thead>
          <tbody>
            {records.map((record, idx) => {
              const name = record.personName || 'Unknown Visitor';
              const exitFormatted =
                record.exitUtc || record.exitLocal
                  ? formatTimeOnly(record.exitLocal, record.exitUtc)
                  : '--';
              const dwellFormatted =
                record.dwellMinutes !== null && record.dwellMinutes !== undefined
                  ? formatTableDwell(record.dwellMinutes)
                  : '--';

              return (
                <tr key={`${record.personId}-${record.entryUtc}-${idx}`}>
                  <td>
                    <div className="d-flex align-items-center gap-2">
                      {record.avatarUrl ? (
                        <img
                          src={record.avatarUrl}
                          alt={name}
                          className="ks-visitor-avatar"
                        />
                      ) : (
                        <span className="ks-visitor-avatar">{getInitials(name)}</span>
                      )}
                      <span style={{ color: '#374151', fontWeight: 500 }}>{name}</span>
                    </div>
                  </td>
                  <td>{formatSex(record)}</td>
                  <td>{formatTimeOnly(record.entryLocal, record.entryUtc)}</td>
                  <td>{exitFormatted}</td>
                  <td>{dwellFormatted}</td>
                </tr>
              );
            })}
          </tbody>
        </Table>
      </div>
    </div>
  );
};
