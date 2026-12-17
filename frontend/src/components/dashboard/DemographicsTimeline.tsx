import React from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useLanguage } from '../../context/LanguageContext';
import { DemographicsPoint } from '../../types';
import { EmptyState } from '../common/EmptyState';

interface DemographicsTimelineProps {
  data: DemographicsPoint[];
}

export const DemographicsTimeline: React.FC<DemographicsTimelineProps> = ({ data }) => {
  const { t } = useLanguage();
  return (
    <div className="ks-card p-3 p-md-4 h-100 d-flex flex-column">
      <div className="d-flex align-items-center justify-content-between mb-3 flex-wrap gap-2">
        <h2 className="h6 fw-semibold m-0" style={{ color: '#20272d' }}>
          {t('demographicsAnalysis')}
        </h2>
        <div className="d-inline-flex align-items-center gap-3 small text-secondary">
          <span className="d-inline-flex align-items-center gap-1">
            <span
              className="rounded-circle d-inline-block"
              style={{ width: 8, height: 8, backgroundColor: '#6CA6A3' }}
            />
            {t('male')}
          </span>
          <span className="d-inline-flex align-items-center gap-1">
            <span
              className="rounded-circle d-inline-block"
              style={{ width: 8, height: 8, backgroundColor: '#BCE2DF' }}
            />
            {t('female')}
          </span>
        </div>
      </div>

      {data.length === 0 ? (
        <div className="flex-grow-1 d-flex align-items-center justify-content-center">
          <EmptyState
            title="No demographics timeline"
            description="No hourly male/female trend records were returned for this period."
          />
        </div>
      ) : (
        <div style={{ width: '100%', height: 270 }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 10, right: 16, left: 0, bottom: 16 }}>
              <defs>
                <linearGradient id="ksMaleFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6CA6A3" stopOpacity={0.22} />
                  <stop offset="95%" stopColor="#6CA6A3" stopOpacity={0.02} />
                </linearGradient>
                <linearGradient id="ksFemaleFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#BCE2DF" stopOpacity={0.28} />
                  <stop offset="95%" stopColor="#BCE2DF" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#eef1f4" vertical={false} />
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
                dataKey="male"
                name="Male"
                stroke="#6CA6A3"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#ksMaleFill)"
              />
              <Area
                type="monotone"
                dataKey="female"
                name="Female"
                stroke="#92CCC8"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#ksFemaleFill)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};
