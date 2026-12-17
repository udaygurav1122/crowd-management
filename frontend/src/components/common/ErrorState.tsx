import React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';
import { Button } from 'react-bootstrap';

interface ErrorStateProps {
  message: string;
  onRetry?: () => void;
}

export const ErrorState: React.FC<ErrorStateProps> = ({ message, onRetry }) => {
  return (
    <div className="ks-card p-4 text-center d-flex flex-column align-items-center justify-content-center gap-2">
      <AlertCircle size={28} color="#d9383a" />
      <div className="fw-semibold" style={{ color: '#20272d' }}>
        Unable to load data
      </div>
      <div className="small text-secondary" style={{ maxWidth: 420 }}>
        {message}
      </div>
      {onRetry && (
        <Button
          size="sm"
          variant="outline-secondary"
          className="mt-2 d-inline-flex align-items-center gap-1"
          onClick={onRetry}
        >
          <RefreshCw size={14} />
          Retry
        </Button>
      )}
    </div>
  );
};
