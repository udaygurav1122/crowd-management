import React from 'react';
import { Spinner } from 'react-bootstrap';

interface LoaderProps {
  message?: string;
  minHeight?: string;
}

export const Loader: React.FC<LoaderProps> = ({
  message = 'Loading data...',
  minHeight = '200px',
}) => {
  return (
    <div
      className="d-flex flex-column align-items-center justify-content-center gap-2 text-secondary"
      style={{ minHeight }}
    >
      <Spinner animation="border" role="status" style={{ color: '#007F7A' }} />
      <span className="small">{message}</span>
    </div>
  );
};
