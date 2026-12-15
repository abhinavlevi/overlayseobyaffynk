import React from 'react';

/**
 * Custom geometric Signal Convergence centerpiece for OverlaySEO.
 * Depicts Traditional Search, Answer Engines, and Generative AI signals
 * converging into a single structured website frame.
 */
export function FooterVisual() {
  return (
    <div
      aria-hidden="true"
      className="relative w-full max-w-[340px] h-[220px] rounded-2xl border border-white/[0.1] bg-[#0b0c0f] p-5 flex items-center justify-center overflow-hidden select-none"
    >
      {/* Subtle coordinate grid */}
      <div
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage: 'radial-gradient(rgba(255,255,255,0.28) 1px, transparent 1px)',
          backgroundSize: '18px 18px',
        }}
      />

      <svg
        viewBox="0 0 280 180"
        className="relative z-10 w-full h-full"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Concentric discovery rings */}
        <circle cx="140" cy="90" r="74" stroke="rgba(255,255,255,0.08)" strokeDasharray="3 4" />
        <circle cx="140" cy="90" r="50" stroke="rgba(255,255,255,0.12)" />

        {/* Converging signal tracks */}
        <path d="M24 38 C 72 38, 92 74, 126 84" stroke="rgba(255,255,255,0.22)" strokeWidth="1.2" />
        <path d="M24 90 L 122 90" stroke="rgba(52,211,153,0.45)" strokeWidth="1.4" />
        <path d="M24 142 C 72 142, 92 106, 126 96" stroke="rgba(255,255,255,0.22)" strokeWidth="1.2" />

        <path d="M256 38 C 208 38, 188 74, 154 84" stroke="rgba(255,255,255,0.22)" strokeWidth="1.2" />
        <path d="M256 90 L 158 90" stroke="rgba(52,211,153,0.45)" strokeWidth="1.4" />
        <path d="M256 142 C 208 142, 188 106, 154 96" stroke="rgba(255,255,255,0.22)" strokeWidth="1.2" />

        {/* Channel pills */}
        <circle cx="24" cy="38" r="3" fill="#8a8f98" />
        <circle cx="24" cy="90" r="3.5" fill="#34d399" />
        <circle cx="24" cy="142" r="3" fill="#8a8f98" />

        <circle cx="256" cy="38" r="3" fill="#8a8f98" />
        <circle cx="256" cy="90" r="3.5" fill="#34d399" />
        <circle cx="256" cy="142" r="3" fill="#8a8f98" />

        {/* Central OverlaySEO Mark */}
        <rect x="122" y="72" width="26" height="26" rx="6" fill="#08090a" stroke="#f7f8f8" strokeOpacity="0.45" strokeWidth="1.8" />
        <rect x="132" y="82" width="26" height="26" rx="6" fill="#14161a" stroke="#f7f8f8" strokeWidth="1.8" />
        <circle cx="145" cy="95" r="3.5" fill="#34d399" className="animate-pulse motion-reduce:animate-none" />
      </svg>

      {/* Channel labels */}
      <div className="absolute bottom-2.5 inset-x-4 flex items-center justify-between text-[10px] font-mono text-[#6e747e]">
        <span>Search</span>
        <span className="text-[#34d399]">OverlaySEO</span>
        <span>AI Discovery</span>
      </div>
    </div>
  );
}
