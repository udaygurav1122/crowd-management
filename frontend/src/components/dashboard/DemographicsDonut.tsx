import React from 'react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { useLanguage } from '../../context/LanguageContext';
import { EmptyState } from '../common/EmptyState';

interface DemographicsDonutProps {
  maleCount: number;
  femaleCount: number;
}

const COLORS = ['#6CA6A3', '#BCE2DF'];

export const DemographicsDonut: React.FC<DemographicsDonutProps> = ({
  maleCount,
  femaleCount,
}) => {
  const { t } = useLanguage();
  const total = maleCount + femaleCount;
  const malePct = total > 0 ? Math.round((maleCount / total) * 100) : 0;
  const femalePct = total > 0 ? 100 - malePct : 0;

  const chartData = [
    { name: t('males'), value: maleCount },
    { name: t('females'), value: femaleCount },
  ];

  return (
    <div className="ks-card p-3 p-md-4 h-100 d-flex flex-column">
      <h2 className="h6 fw-semibold mb-3" style={{ color: '#20272d' }}>
        {t('chartOfDemographics')}
      </h2>

      {total === 0 ? (
        <div className="flex-grow-1 d-flex align-items-center justify-content-center">
          <EmptyState
            title="No demographics data"
            description="No male/female distribution data available for this period."
          />
        </div>
      ) : (
        <>
          <div className="position-relative mx-auto" style={{ width: '100%', height: 210 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={58}
                  outerRadius={80}
                  paddingAngle={4}
                  cornerRadius={8}
                  dataKey="value"
                  stroke="none"
                >
                  {chartData.map((entry, idx) => (
                    <Cell key={entry.name} fill={COLORS[idx % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(val: number, name: string) => [
                    `${val.toLocaleString()} (${Math.round((val / total) * 100)}%)`,
                    name,
                  ]}
                />
              </PieChart>
            </ResponsiveContainer>

            <div
              className="position-absolute top-50 start-50 translate-middle text-center pointer-events-none"
              style={{ pointerEvents: 'none' }}
            >
              <div className="text-secondary" style={{ fontSize: '0.72rem' }}>
                {t('totalCrowd')}
              </div>
              <div className="fw-bold" style={{ fontSize: '1.15rem', color: '#20272d' }}>
                100%
              </div>
            </div>
          </div>

          <div className="d-flex flex-column gap-2 mt-2 px-2">
            <div className="d-flex align-items-center gap-2 small">
              <span
                className="d-inline-block rounded-circle"
                style={{ width: 10, height: 10, backgroundColor: COLORS[0] }}
              />
              <span className="fw-semibold" style={{ color: '#20272d' }}>
                {malePct}% {t('males')}
              </span>
            </div>
            <div className="d-flex align-items-center gap-2 small">
              <span
                className="d-inline-block rounded-circle"
                style={{ width: 10, height: 10, backgroundColor: COLORS[1] }}
              />
              <span className="fw-semibold" style={{ color: '#20272d' }}>
                {femalePct}% {t('females')}
              </span>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
