import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from 'react-bootstrap';

export const NotFound: React.FC = () => {
  return (
    <div className="min-vh-100 d-flex flex-column align-items-center justify-content-center p-4 text-center">
      <h1 className="display-5 fw-bold" style={{ color: '#003F3D' }}>
        404
      </h1>
      <p className="text-secondary mb-4">The requested page could not be found.</p>
      <Link to="/overview">
        <Button style={{ backgroundColor: '#007F7A', borderColor: '#007F7A' }}>
          Back to Overview
        </Button>
      </Link>
    </div>
  );
};
