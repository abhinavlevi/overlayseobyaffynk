import { NextResponse } from 'next/server';
import { getActiveWorkspace, type ActiveWorkspaceContext } from '@/lib/supabase/workspace';
import {
  evaluateWorkspacePolicy,
  type WorkspacePermission,
} from '@/lib/saas/rbac';
import {
  checkEntitlement,
  type EntitlementCheckResult,
  type EntitlementKey,
} from '@/lib/saas/entitlements';

export interface AuthorizedContext {
  ok: true;
  ctx: ActiveWorkspaceContext;
  entitlement?: EntitlementCheckResult;
}

export interface AuthorizationFailure {
  ok: false;
  response: NextResponse;
}

/**
 * Unified server-only authorization pipeline:
 * 1. Authenticate user & resolve verified active workspace membership
 * 2. Evaluate RBAC + ABAC policy (including membership status & website scope)
 * 3. Check subscription entitlement when applicable
 */
export async function authorizeWorkspaceAction(options: {
  permission: WorkspacePermission;
  websiteId?: string | null;
  entitlement?: EntitlementKey;
}): Promise<AuthorizedContext | AuthorizationFailure> {
  const ctx = await getActiveWorkspace();
  if (!ctx) {
    return {
      ok: false,
      response: NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 }),
    };
  }

  const policy = evaluateWorkspacePolicy({
    role: ctx.role,
    membershipStatus: ctx.membershipStatus,
    customPermissions: ctx.customPermissions,
    permission: options.permission,
    websiteId: options.websiteId,
  });

  if (!policy.allowed) {
    return {
      ok: false,
      response: NextResponse.json(
        {
          ok: false,
          code: policy.deniedBy?.toUpperCase() || 'FORBIDDEN',
          error: policy.reason || 'Forbidden',
        },
        { status: 403 }
      ),
    };
  }

  if (options.entitlement) {
    const ent = await checkEntitlement(ctx.workspaceId, options.entitlement);
    if (!ent.allowed) {
      return {
        ok: false,
        response: NextResponse.json(
          {
            ok: false,
            code: 'PLAN_LIMIT_REACHED',
            error: ent.reason || 'Subscription plan limit reached.',
            entitlement: ent,
          },
          { status: 403 }
        ),
      };
    }
    return { ok: true, ctx, entitlement: ent };
  }

  return { ok: true, ctx };
}
