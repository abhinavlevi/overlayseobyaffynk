import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getWorkspaceAccessGate } from '@/lib/security/studioGate';
import { StudioLockedView } from '@/components/studio/StudioLockedView';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'OverlaySEO Visual Studio',
  robots: { index: false, follow: false },
};

export default async function ToolLayout({ children }: { children: React.ReactNode }) {
  const gate = await getWorkspaceAccessGate();

  if (!gate.authenticated) {
    redirect('/login?next=%2Ftool');
  }

  if (!gate.basicOnboardingCompleted) {
    redirect('/onboarding');
  }

  const canPreviewStudio = Boolean(gate.basicOnboardingCompleted && gate.websiteUrl);
  if (!gate.studioUnlocked && !canPreviewStudio) {
    return <StudioLockedView gate={gate} />;
  }

  return <>{children}</>;
}
