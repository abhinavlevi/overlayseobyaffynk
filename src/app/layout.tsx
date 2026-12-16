import type { Metadata, Viewport } from 'next';
import { Analytics } from '@vercel/analytics/next';
import './globals.css';
import { ThemeProvider } from '@/components/ThemeProvider';
import { ToastProvider } from '@/components/feedback/ToastProvider';
import { ErrorBoundary } from '@/components/feedback/ErrorBoundary';
import { NetworkStatusBanner } from '@/components/feedback/NetworkStatusBanner';
import { RouteProgress } from '@/components/navigation/RouteProgress';
import { CommandPalette } from '@/components/navigation/CommandPalette';
import { SITE_URL, buildPageMetadata } from '@/lib/seo/siteConfig';
import { getOrganizationSchema, getWebSiteSchema, getSoftwareApplicationSchema } from '@/lib/seo/schema';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#08090a' },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  manifest: '/site.webmanifest',
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/favicon.svg', type: 'image/svg+xml' },
      { url: '/icons/icon-16.png', sizes: '16x16', type: 'image/png' },
      { url: '/icons/icon-32.png', sizes: '32x32', type: 'image/png' },
      { url: '/icons/icon-48.png', sizes: '48x48', type: 'image/png' },
    ],
    apple: [{ url: '/icons/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  ...buildPageMetadata({
    title: 'OverlaySEO by affynk: Visual SEO, AEO & GEO Optimization',
    description:
      'Audit live websites, inspect Traditional SEO, Answer Engine (AEO), and Generative Engine (GEO) signals, and preview copy improvements in real time.',
    path: '/',
  }),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const schemas = [
    getOrganizationSchema(),
    getWebSiteSchema(),
    getSoftwareApplicationSchema(),
  ];

  return (
    <html lang="en" data-theme="light">
      <body className="antialiased font-sans">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schemas) }}
        />
        <ThemeProvider>
          <ToastProvider>
            <RouteProgress />
            <ErrorBoundary>{children}</ErrorBoundary>
            <CommandPalette />
            <NetworkStatusBanner />
          </ToastProvider>
        </ThemeProvider>
        <Analytics />
      </body>
    </html>
  );
}
