import type { Metadata } from 'next';
import { buildPageMetadata } from '@/lib/seo/siteConfig';

export const metadata: Metadata = buildPageMetadata({
  title: 'Settings & Integrations — OverlaySEO by affynk',
  description: 'Configure AI providers (Claude, OpenAI, Gemini) and Model Context Protocol (MCP) server integrations.',
  path: '/settings',
  noIndex: true,
});

export default function SettingsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
