import React from 'react';

export type LogoVariant = 'auto' | 'light' | 'dark' | 'monochrome';

interface AffynkLogoProps {
  size?: number;
  className?: string;
  variant?: LogoVariant;
  showWordmark?: boolean;
  showSubtext?: boolean;
}

export const AffynkLogo: React.FC<AffynkLogoProps> = ({
  size = 22,
  className = '',
  variant = 'auto',
  showWordmark = false,
  showSubtext = false,
}) => {
  const strokeColor =
    variant === 'light'
      ? '#F7F8F8'
      : variant === 'dark'
      ? '#09090B'
      : 'currentColor';

  const dotColor =
    variant === 'monochrome'
      ? strokeColor
      : variant === 'light'
      ? '#34D399'
      : '#10B981';

  const textColorClass =
    variant === 'light'
      ? 'text-[#F7F8F8]'
      : variant === 'dark'
      ? 'text-[#09090B]'
      : 'text-[var(--text-primary)]';

  return (
    <span className={`inline-flex items-center gap-2 ${textColorClass} ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect x="3" y="3" width="19" height="19" rx="5" stroke={strokeColor} strokeWidth="2.2" />
        <rect
          x="10"
          y="10"
          width="19"
          height="19"
          rx="5"
          fill={strokeColor}
          fillOpacity="0.08"
          stroke={strokeColor}
          strokeWidth="2.2"
        />
        <circle cx="19.5" cy="19.5" r="3" fill={dotColor} />
      </svg>
      {showWordmark && (
        <span className="inline-flex items-baseline gap-1.5">
          <span className="font-semibold text-sm tracking-tight">OverlaySEO</span>
          {showSubtext && <span className="text-[11px] opacity-65">by affynk</span>}
        </span>
      )}
    </span>
  );
};

export const OverlaySEOLogo = AffynkLogo;
