import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getActiveWorkspace } from '@/lib/supabase/workspace';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default async function OnboardingLayout({ children }: { children: React.ReactNode }) {
  const ctx = await getActiveWorkspace();
  if (!ctx) {
    redirect('/login?next=%2Fonboarding');
  }
  return <>{children}</>;
}
