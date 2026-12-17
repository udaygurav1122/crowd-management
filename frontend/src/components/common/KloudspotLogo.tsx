import React from 'react';

interface KloudspotLogoProps {
  compact?: boolean;
  height?: number;
}

export const KloudspotLogo: React.FC<KloudspotLogoProps> = ({
  compact = false,
  height = 28,
}) => {
  return (
    <div className="d-inline-flex align-items-center gap-2 select-none">
      <svg
        width={height}
        height={height}
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <path
          d="M18 3C10.82 3 5 8.82 5 16C5 21.1 7.93 25.51 12.2 27.64L12.4 33L17.4 29C17.6 29 17.8 29 18 29C25.18 29 31 23.18 31 16C31 8.82 25.18 3 18 3Z"
          fill="#FFFFFF"
        />
        <path
          d="M12.5 14.2C15.54 11.4 20.46 11.4 23.5 14.2"
          stroke="#063937"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        <path
          d="M14.7 17.1C16.52 15.4 19.48 15.4 21.3 17.1"
          stroke="#063937"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        <circle cx="18" cy="20.2" r="1.7" fill="#063937" />
      </svg>
      {!compact && (
        <span
          style={{
            color: '#FFFFFF',
            fontWeight: 600,
            fontSize: '1.15rem',
            letterSpacing: '-0.02em',
            lineHeight: 1,
          }}
        >
          kloudspot
        </span>
      )}
    </div>
  );
};

export const NetworkPatternSvg: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    className={className}
    viewBox="0 0 240 240"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    preserveAspectRatio="none"
    aria-hidden="true"
  >
    <path
      d="M0 190L65 130L145 165L240 90M25 240L65 130L110 55L210 35M145 165L185 240M65 130L0 85M110 55L175 110L240 160M175 110L145 165"
      stroke="#66D1CA"
      strokeWidth="1"
    />
    <circle cx="65" cy="130" r="2.5" fill="#66D1CA" />
    <circle cx="145" cy="165" r="2.5" fill="#66D1CA" />
    <circle cx="110" cy="55" r="2.5" fill="#66D1CA" />
    <circle cx="175" cy="110" r="2.5" fill="#66D1CA" />
  </svg>
);
