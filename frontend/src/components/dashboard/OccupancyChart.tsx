import React from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useLanguage } from '../../context/LanguageContext';
import { OccupancyPoint } from '../../types';
import { EmptyState } from '../common/EmptyState';

interface OccupancyChartProps {
  data: OccupancyPoint[];
  showLiveMarker: boolean;
}

const LiveBadgeLabel: React.FC<{ viewBox?: { x?: number; y?: number } }> = ({ viewBox }) => {
  const x = viewBox?.x ?? 0;
  return (
    <g transform={`translate(${x - 10}, 4)`}>
      <rect width="20" height="36" rx="3" fill="#B91C1C" />
      <text
        x="10"
        y="18"
        fill="#FFFFFF"
        fontSize="9"
        fontWeight="700"
        textAnchor="middle"
        dominantBaseline="middle"
        transform="rotate(-90, 10, 18)"
      >
        LIVE
      </text>
    </g>
  );
};

export const OccupancyChart: React.FC<OccupancyChartProps> = ({
  data,
  showLiveMarker,
}) => {
  const { t } = useLanguage();
  const nowMs = Date.now();
  const visibleData = showLiveMarker
    ? data.filter((pt) => pt.utc === 0 || pt.utc <= nowMs)
    : data;
  const lastPoint = visibleData.length > 0 ? visibleData[visibleData.length - 1] : null;

  return (
    <div className="ks-card p-3 p-md-4 mb-4">
      <div className="d-flex align-items-center justify-content-between mb-3">
        <h2 className="h6 fw-semibold m-0" style={{ color: '#20272d' }}>
          {t('overallOccupancy')}
        </h2>
        <div className="d-inline-flex align-items-center gap-2 small text-secondary">
          <span
            className="rounded-circle d-inline-block"
            style={{ width: 9, height: 9, backgroundColor: '#13A89E' }}
          />
          <span>{t('occupancy')}</span>
        </div>
      </div>

      {visibleData.length === 0 ? (
        <EmptyState
          title="No occupancy timeline data"
          description="No hourly occupancy records were returned for this site and date."
        />
      ) : (
        <div style={{ width: '100%', height: 270 }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={visibleData} margin={{ top: 20, right: 20, left: 0, bottom: 16 }}>
              <defs>
                <linearGradient id="ksOccupancyFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#13A89E" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#13A89E" stopOpacity={0.01} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#eef1f4" vertical={true} />
              <XAxis
                dataKey="timeLabel"
                tick={{ fontSize: 11, fill: '#777f85' }}
                axisLine={{ stroke: '#e5e8eb' }}
                tickLine={false}
                label={{
                  value: 'Time',
                  position: 'insideBottom',
                  offset: -10,
                  style: { fontSize: 11, fill: '#5c646b', fontWeight: 500 },
                }}
              />
              <YAxis
                tick={{ fontSize: 11, fill: '#777f85' }}
                axisLine={{ stroke: '#e5e8eb' }}
                tickLine={false}
                label={{
                  value: 'Count',
                  angle: -90,
                  position: 'insideLeft',
                  style: { fontSize: 11, fill: '#5c646b', fontWeight: 500 },
                }}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: 8,
                  border: '1px solid #e5e8eb',
                  fontSize: '0.82rem',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                }}
              />
              <Area
                type="monotone"
                dataKey="occupancy"
                name="Occupancy"
                stroke="#4d9b97"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#ksOccupancyFill)"
                activeDot={{ r: 5, fill: '#007F7A' }}
              />
              {showLiveMarker && lastPoint && (
                <ReferenceLine
                  x={lastPoint.timeLabel}
                  stroke="#B91C1C"
                  strokeDasharray="4 4"
                  strokeWidth={1.5}
                  label={<LiveBadgeLabel />}
                />
              )}
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};
