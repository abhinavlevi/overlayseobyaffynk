import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

export default function DashboardStudioRedirectPage() {
  redirect('/dashboard/tool');
}
