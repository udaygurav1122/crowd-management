import React from 'react';
import { TrendingDown, TrendingUp } from 'lucide-react';

interface MetricCardProps {
  title: string;
  value: string;
  isLive?: boolean;
  delta?: {
    percent: number;
    direction: 'up' | 'down' | 'flat';
  } | null;
  comparisonLabel?: string;
}

export const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  isLive = false,
  delta,
  comparisonLabel = 'than yesterday',
}) => {
  return (
    <div className="ks-kpi-col h-100 d-flex flex-column justify-content-between">
      <div className="ks-kpi-label">
        <span>{title}</span>
        {isLive && (
          <span
            className="d-inline-block rounded-circle"
            style={{
              width: 8,
              height: 8,
              backgroundColor: '#16a34a',
              boxShadow: '0 0 0 3px rgba(22, 163, 74, 0.2)',
            }}
            title="Live metric"
          />
        )}
      </div>

      <div className="ks-kpi-value">{value}</div>

      <div className="ks-kpi-trend">
        {delta ? (
          <>
            {delta.direction === 'down' ? (
              <TrendingDown size={15} color="#dc2626" />
            ) : (
              <TrendingUp size={15} color="#16a34a" />
            )}
            <span>
              {delta.percent}%{' '}
              {delta.direction === 'down'
                ? 'Less'
                : delta.direction === 'up'
                ? 'More'
                : 'Same'}{' '}
              {comparisonLabel}
            </span>
          </>
        ) : (
          <span className="text-muted">No prior day comparison</span>
        )}
      </div>
    </div>
  );
};
