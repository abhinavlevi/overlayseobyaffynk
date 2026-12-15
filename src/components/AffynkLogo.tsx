import React from 'react';

interface AffynkLogoProps {
  size?: number;
  className?: string;
}

export const AffynkLogo: React.FC<AffynkLogoProps> = ({ size = 22, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <circle cx="12" cy="12" r="10.5" fill="#F7F8F8" fillOpacity="0.06" stroke="#F7F8F8" strokeOpacity="0.22" strokeWidth="1.2" />
    <path d="M5.2 14.5L9.5 18.8C6.9 18.1 5.9 17.1 5.2 14.5Z" fill="#F7F8F8" />
    <path d="M5.2 11.4L12.6 18.8C11.4 19 10.6 19 9.8 18.8L5.2 14.2C5 13.4 5 12.6 5.2 11.4Z" fill="#F7F8F8" fillOpacity="0.85" />
    <path d="M6.4 8.3L15.7 17.6C15 18.1 14.3 18.4 13.6 18.6L5.4 10.4C5.6 9.7 5.9 9 6.4 8.3Z" fill="#F7F8F8" fillOpacity="0.65" />
    <path d="M8.6 5.8C12.3 4.3 16.7 5.6 18.5 9.2C19.6 11.4 19.3 14.1 17.6 16.1L7.9 6.4C8.1 6.2 8.4 6 8.6 5.8Z" fill="#F7F8F8" />
  </svg>
);
