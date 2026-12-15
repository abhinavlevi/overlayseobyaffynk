import { ImageResponse } from 'next/og';

export const alt = 'OverlaySEO by affynk — Make your website impossible to overlook.';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          background: '#08090a',
          color: '#f7f8f8',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'stretch',
          padding: '64px 72px',
          fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
          position: 'relative',
        }}
      >
        {/* Left: Brand + Campaign Copy */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            maxWidth: '680px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <svg width="36" height="36" viewBox="0 0 32 32" fill="none">
              <rect x="3" y="3" width="19" height="19" rx="5" stroke="#F7F8F8" strokeWidth="2.2" />
              <rect x="10" y="10" width="19" height="19" rx="5" fill="#F7F8F8" fillOpacity="0.1" stroke="#F7F8F8" strokeWidth="2.2" />
              <circle cx="19.5" cy="19.5" r="3" fill="#34D399" />
            </svg>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
              <span style={{ fontSize: '26px', fontWeight: 600, letterSpacing: '-0.02em' }}>OverlaySEO</span>
              <span style={{ fontSize: '18px', color: '#8a8f98' }}>by affynk</span>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div
              style={{
                fontSize: '56px',
                fontWeight: 600,
                lineHeight: 1.06,
                letterSpacing: '-0.03em',
                color: '#f7f8f8',
              }}
            >
              Make your website impossible to overlook.
            </div>
            <div style={{ fontSize: '22px', color: '#8a8f98', lineHeight: 1.4 }}>
              SEO, AEO and GEO intelligence for the next era of search.
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', fontSize: '16px', color: '#6e747e' }}>
            <span>overlayseo.affynk.com</span>
            <span>·</span>
            <span>Traditional Search · Answer Engines · Generative AI</span>
          </div>
        </div>

        {/* Right: Architectural Multi-Layer Overlay Graphic */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '340px',
            position: 'relative',
          }}
        >
          <div
            style={{
              width: '280px',
              height: '280px',
              borderRadius: '36px',
              border: '2px solid rgba(247,248,248,0.18)',
              background: 'rgba(247,248,248,0.03)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              position: 'relative',
            }}
          >
            <div
              style={{
                width: '190px',
                height: '190px',
                borderRadius: '28px',
                border: '2px solid rgba(247,248,248,0.35)',
                background: 'rgba(247,248,248,0.06)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <div
                style={{
                  width: '44px',
                  height: '44px',
                  borderRadius: '9999px',
                  background: '#34d399',
                }}
              />
            </div>
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
