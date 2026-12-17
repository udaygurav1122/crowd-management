import React, { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { Alert, Spinner } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext';
import { extractApiError } from '../services/api';
import { KloudspotLogo, NetworkPatternSvg } from '../components/common/KloudspotLogo';

export const Login: React.FC = () => {
  const { isAuthenticated, login } = useAuth();
  const navigate = useNavigate();

  const [loginId, setLoginId] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (isAuthenticated) {
    return <Navigate to="/overview" replace />;
  }

  const validateForm = (): string | null => {
    const trimmedId = loginId.trim();
    if (!trimmedId) {
      return 'Please enter your Email or Log In ID.';
    }
    if (trimmedId.includes('@')) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(trimmedId)) {
        return 'Please enter a valid email address.';
      }
    }
    if (!password) {
      return 'Please enter your password.';
    }
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      await login({ email: loginId.trim(), password });
      navigate('/overview', { replace: true });
    } catch (err) {
      setError(
        extractApiError(err, 'Invalid credentials. Please check your login ID and password.')
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="ks-login-page">
      <div className="ks-login-container">
        <div className="ks-login-hero">
          <h1>
            Welcome to the
            <br />
            Crowd Management System
          </h1>
        </div>

        <section className="ks-login-card" aria-label="Authentication form">
          <div className="ks-login-card-header">
            <NetworkPatternSvg className="ks-network-overlay" />
            <div style={{ position: 'relative', zIndex: 1 }}>
              <KloudspotLogo height={30} />
            </div>
          </div>

          <div className="ks-login-card-body">
            <form onSubmit={handleSubmit} noValidate>
              {error && (
                <Alert variant="danger" className="py-2 px-3 small mb-3">
                  {error}
                </Alert>
              )}

              <div className="ks-floating-field">
                <label htmlFor="loginIdInput" className="ks-floating-label">
                  Log In <span className="text-danger">*</span>
                </label>
                <div className="ks-floating-input-wrap">
                  <input
                    id="loginIdInput"
                    type="text"
                    className="ks-floating-input"
                    placeholder="Enter email or login ID"
                    value={loginId}
                    onChange={(e) => setLoginId(e.target.value)}
                    autoComplete="username"
                    disabled={submitting}
                    required
                  />
                </div>
              </div>

              <div className="ks-floating-field mb-4">
                <label htmlFor="passwordInput" className="ks-floating-label">
                  Password <span className="text-danger">*</span>
                </label>
                <div className="ks-floating-input-wrap">
                  <input
                    id="passwordInput"
                    type={showPassword ? 'text' : 'password'}
                    className="ks-floating-input"
                    placeholder="Enter password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                    disabled={submitting}
                    required
                  />
                  <button
                    type="button"
                    className="ks-eye-btn"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    tabIndex={-1}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <button type="submit" className="ks-login-btn" disabled={submitting}>
                {submitting ? (
                  <span className="d-inline-flex align-items-center justify-content-center gap-2">
                    <Spinner animation="border" size="sm" />
                    Logging in...
                  </span>
                ) : (
                  'Login'
                )}
              </button>
            </form>
          </div>
        </section>
      </div>
    </main>
  );
};
