import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { getActiveWorkspace } from '@/lib/supabase/workspace';
import { evaluateWorkspacePolicy } from '@/lib/saas/rbac';
import { checkCanCreateWorkspace, checkEntitlement, getWorkspaceSubscriptionPlan } from '@/lib/saas/entitlements';
import { recordWorkspaceActivity } from '@/lib/saas/auditLog';

export async function GET() {
  try {
    const ctx = await getActiveWorkspace();
    if (!ctx) {
      return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
    }

    const policy = evaluateWorkspacePolicy({
      role: ctx.role,
      membershipStatus: ctx.membershipStatus,
      customPermissions: ctx.customPermissions,
      permission: 'billing:view',
    });
    if (!policy.allowed) {
      return NextResponse.json({ ok: false, error: policy.reason }, { status: 403 });
    }

    const supabase = await createSupabaseServerClient();
    const [subInfo, { data: subRow }, { data: billingDetails }, { data: invoices }, wsEnt, aiEnt, memEnt] =
      await Promise.all([
        getWorkspaceSubscriptionPlan(ctx.workspaceId),
        supabase.from('subscriptions').select('*').eq('workspace_id', ctx.workspaceId).maybeSingle(),
        supabase.from('billing_details').select('*').eq('workspace_id', ctx.workspaceId).maybeSingle(),
        supabase
          .from('invoices')
          .select('*')
          .eq('workspace_id', ctx.workspaceId)
          .order('created_at', { ascending: false })
          .limit(20),
        checkCanCreateWorkspace(ctx.userId),
        checkEntitlement(ctx.workspaceId, 'ai_requests'),
        checkEntitlement(ctx.workspaceId, 'members'),
      ]);

    return NextResponse.json({
      ok: true,
      subscription: {
        plan: subInfo.plan,
        status: subInfo.status,
        billingInterval: subRow?.billing_interval || 'monthly',
        currentPeriodEnd: subRow?.current_period_end || null,
        cancelAt: subRow?.cancel_at || null,
      },
      billingDetails: billingDetails || null,
      invoices: invoices || [],
      entitlements: {
        workspaces: wsEnt,
        aiRequests: aiEnt,
        members: memEnt,
      },
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : 'Failed to load billing details' },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  try {
    const ctx = await getActiveWorkspace();
    if (!ctx) {
      return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
    }

    const policy = evaluateWorkspacePolicy({
      role: ctx.role,
      membershipStatus: ctx.membershipStatus,
      customPermissions: ctx.customPermissions,
      permission: 'billing:manage',
    });
    if (!policy.allowed) {
      return NextResponse.json({ ok: false, error: policy.reason }, { status: 403 });
    }

    const body = await req.json();
    const payload = {
      workspace_id: ctx.workspaceId,
      billing_email: String(body?.billing_email || '').trim().slice(0, 120),
      billing_name: String(body?.billing_name || '').trim().slice(0, 120),
      company_name: String(body?.company_name || '').trim().slice(0, 120),
      tax_id: String(body?.tax_id || '').trim().slice(0, 60),
      address_line1: String(body?.address_line1 || '').trim().slice(0, 160),
      city: String(body?.city || '').trim().slice(0, 80),
      country: String(body?.country || '').trim().slice(0, 60),
      postal_code: String(body?.postal_code || '').trim().slice(0, 30),
      updated_at: new Date().toISOString(),
    };

    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from('billing_details')
      .upsert(payload, { onConflict: 'workspace_id' })
      .select('*')
      .single();

    if (error) throw error;

    await recordWorkspaceActivity({
      workspaceId: ctx.workspaceId,
      actorUserId: ctx.userId,
      eventType: 'billing.details_updated',
      summary: 'Updated workspace billing details',
    });

    return NextResponse.json({ ok: true, billingDetails: data });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : 'Failed to update billing details' },
      { status: 500 }
    );
  }
}
