import React from 'react';
import { Bell, MapPin, X } from 'lucide-react';
import { Offcanvas } from 'react-bootstrap';
import { useLanguage } from '../../context/LanguageContext';
import { AlertItem } from '../../types';

interface AlertsDrawerProps {
  show: boolean;
  onClose: () => void;
  alerts: AlertItem[];
  onClearAlerts: () => void;
}

function getSeverityStyle(severity: string): { bg: string; label: string } {
  const normalized = severity.trim().toLowerCase();
  if (normalized === 'high' || normalized === 'critical') {
    return { bg: '#D92D20', label: 'High' };
  }
  if (normalized === 'medium' || normalized === 'warning') {
    return { bg: '#F59E0B', label: 'Medium' };
  }
  return { bg: '#12B76A', label: 'Low' };
}

function formatAlertTitle(alert: AlertItem): string {
  const actionLabel =
    alert.action.charAt(0).toUpperCase() + alert.action.slice(1).toLowerCase();
  if (alert.personName) {
    return `${alert.personName} ${actionLabel}`;
  }
  return `${actionLabel} Alert`;
}

export const AlertsDrawer: React.FC<AlertsDrawerProps> = ({
  show,
  onClose,
  alerts,
  onClearAlerts,
}) => {
  const { t } = useLanguage();
  return (
    <Offcanvas
      show={show}
      onHide={onClose}
      placement="end"
      className="ks-alerts-drawer"
    >
      <div className="d-flex align-items-center justify-content-between px-3 py-3 border-bottom bg-white">
        <div className="d-flex align-items-center gap-2">
          <h2 className="h6 fw-semibold m-0" style={{ color: '#20272d' }}>
            {t('alerts')}
          </h2>
          {alerts.length > 0 && (
            <button
              type="button"
              className="btn btn-link btn-sm p-0 text-decoration-none"
              style={{ fontSize: '0.75rem', color: '#007F7A' }}
              onClick={onClearAlerts}
            >
              {t('clear')}
            </button>
          )}
        </div>
        <button
          type="button"
          className="btn btn-link p-1 text-secondary border-0"
          onClick={onClose}
          aria-label="Close alerts"
        >
          <X size={20} />
        </button>
      </div>

      <Offcanvas.Body className="p-3" style={{ backgroundColor: '#FAFBFB' }}>
        {alerts.length === 0 ? (
          <div className="h-100 d-flex flex-column align-items-center justify-content-center text-center text-secondary py-5">
            <Bell size={32} strokeWidth={1.5} className="mb-2 opacity-50" />
            <div className="fw-semibold small" style={{ color: '#20272d' }}>
              {t('noAlertsTitle')}
            </div>
            <div className="small mt-1" style={{ maxWidth: 240 }}>
              {t('noAlertsDesc')}
            </div>
          </div>
        ) : (
          <div className="d-flex flex-column gap-2">
            {alerts.map((alert, idx) => {
              const sev = getSeverityStyle(alert.severity);
              const isHighlighted = !alert.read || idx === 0;
              return (
                <div
                  key={alert.id}
                  className={`ks-alert-card ${isHighlighted ? 'highlighted' : ''}`}
                >
                  <div className="d-flex align-items-center gap-1 mb-1" style={{ fontSize: '0.75rem' }}>
                    {alert.dateLabel ? (
                      <>
                        <span className="text-secondary">{alert.dateLabel}</span>
                        <span className="fw-bold" style={{ color: '#20272d' }}>
                          {alert.timeLabel}
                        </span>
                      </>
                    ) : (
                      <span className="text-secondary">{alert.eventTime}</span>
                    )}
                  </div>

                  <div
                    className="fw-semibold mb-2"
                    style={{ fontSize: '0.9rem', color: '#20272d' }}
                  >
                    {formatAlertTitle(alert)}
                  </div>

                  <div className="d-flex align-items-center justify-content-between gap-2">
                    <div
                      className="d-inline-flex align-items-center gap-1 text-secondary"
                      style={{ fontSize: '0.78rem' }}
                    >
                      <MapPin size={14} strokeWidth={1.8} />
                      <span>{alert.zone}</span>
                    </div>
                    <span
                      className="ks-severity-pill"
                      style={{ backgroundColor: sev.bg }}
                    >
                      {sev.label}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Offcanvas.Body>
    </Offcanvas>
  );
};
