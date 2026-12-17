import React from 'react';
import { Inbox } from 'lucide-react';

interface EmptyStateProps {
  title?: string;
  description?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title = 'No data available',
  description = 'There are no records for the selected site and date.',
}) => {
  return (
    <div className="p-5 text-center d-flex flex-column align-items-center justify-content-center gap-2 text-secondary">
      <Inbox size={32} strokeWidth={1.5} />
      <div className="fw-semibold" style={{ color: '#20272d', fontSize: '0.95rem' }}>
        {title}
      </div>
      <div className="small" style={{ maxWidth: 360 }}>
        {description}
      </div>
    </div>
  );
};
