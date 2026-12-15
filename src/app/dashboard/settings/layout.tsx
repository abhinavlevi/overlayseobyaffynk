import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { buildPageMetadata } from '@/lib/seo/siteConfig';
import { getActiveWorkspace } from '@/lib/supabase/workspace';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = buildPageMetadata({
  title: 'Settings & Integrations | OverlaySEO by affynk',
  description: 'Configure AI providers (Claude, OpenAI, Gemini) and Model Context Protocol (MCP) server integrations.',
  path: '/dashboard/settings',
  noIndex: true,
});

export default async function SettingsLayout({ children }: { children: React.ReactNode }) {
  const ctx = await getActiveWorkspace();
  if (!ctx) {
    redirect('/login?next=%2Fdashboard%2Fsettings');
  }
  return <>{children}</>;
}
