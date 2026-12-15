export type WorkspaceRole = 'owner' | 'admin' | 'editor' | 'viewer';

export type WorkspacePermission =
  | 'workspace:read'
  | 'workspace:rename'
  | 'content:write'
  | 'audit:run'
  | 'studio:access'
  | 'ai:run'
  | 'reports:export'
  | 'storage:write'
  | 'domain:verify'
  | 'members:manage'
  | 'permissions:manage'
  | 'integrations:manage'
  | 'billing:view'
  | 'billing:manage'
  | 'domain:transfer'
  | 'workspace:delete';

export interface CustomPermissions {
  allow?: WorkspacePermission[];
  deny?: WorkspacePermission[];
  websiteIds?: string[];
  aiLimitOverride?: number;
}

export interface PolicyEvaluationInput {
  role: string | null | undefined;
  membershipStatus?: string | null;
  customPermissions?: CustomPermissions | null;
  permission: WorkspacePermission;
  websiteId?: string | null;
}

export interface PolicyEvaluationResult {
  allowed: boolean;
  deniedBy: 'membership' | 'website_scope' | 'abac_deny' | 'rbac' | null;
  reason?: string;
}

export const OWNER_SAFEGUARD_PERMISSIONS = new Set<WorkspacePermission>([
  'billing:manage',
  'domain:transfer',
  'workspace:delete',
  'permissions:manage',
]);

export const CONFIGURABLE_PERMISSIONS: Array<{
  key: WorkspacePermission;
  area: 'General' | 'Analysis & Studio' | 'Team & Integrations' | 'Billing';
  label: string;
  description: string;
  ownerOnly?: boolean;
}> = [
  { key: 'workspace:read', area: 'General', label: 'View dashboard & analytics', description: 'Read workspace overview, scores, and reports' },
  { key: 'workspace:rename', area: 'General', label: 'Rename & edit workspace', description: 'Update workspace name, description, and avatar' },
  { key: 'audit:run', area: 'Analysis & Studio', label: 'Run website audits & crawls', description: 'Trigger discovery and SEO/AEO/GEO audits' },
  { key: 'content:write', area: 'Analysis & Studio', label: 'Edit recommendations & brand', description: 'Update brand knowledge and onboarding answers' },
  { key: 'studio:access', area: 'Analysis & Studio', label: 'Use Visual Studio', description: 'Inspect and optimize live pages in Visual Studio' },
  { key: 'ai:run', area: 'Analysis & Studio', label: 'Use AI Analyst', description: 'Run AI-powered copy and SEO suggestions' },
  { key: 'reports:export', area: 'Analysis & Studio', label: 'Export reports & files', description: 'Export audit reports and download assets' },
  { key: 'domain:verify', area: 'Team & Integrations', label: 'Verify domain ownership', description: 'Run DNS, HTML, or Meta tag ownership checks' },
  { key: 'members:manage', area: 'Team & Integrations', label: 'Invite & manage members', description: 'Send invitations and manage non-owner members' },
  { key: 'integrations:manage', area: 'Team & Integrations', label: 'Manage integrations & MCP', description: 'Configure AI providers and MCP access tokens' },
  { key: 'billing:view', area: 'Billing', label: 'View billing & invoices', description: 'Inspect subscription plan, usage, and invoices' },
  { key: 'billing:manage', area: 'Billing', label: 'Manage subscription & billing', description: 'Upgrade, downgrade, cancel, or update billing info', ownerOnly: true },
  { key: 'permissions:manage', area: 'Team & Integrations', label: 'Configure ABAC permissions', description: 'Customize member-level permission overrides', ownerOnly: true },
  { key: 'domain:transfer', area: 'General', label: 'Transfer domain ownership', description: 'Transfer workspace ownership or primary domain', ownerOnly: true },
  { key: 'workspace:delete', area: 'General', label: 'Delete workspace', description: 'Initiate staged workspace deletion', ownerOnly: true },
];

const PERMISSION_ROLES: Record<WorkspacePermission, WorkspaceRole[]> = {
  'workspace:read': ['owner', 'admin', 'editor', 'viewer'],
  'workspace:rename': ['owner', 'admin'],
  'content:write': ['owner', 'admin', 'editor'],
  'audit:run': ['owner', 'admin', 'editor'],
  'studio:access': ['owner', 'admin', 'editor'],
  'ai:run': ['owner', 'admin', 'editor'],
  'reports:export': ['owner', 'admin', 'editor'],
  'storage:write': ['owner', 'admin', 'editor'],
  'domain:verify': ['owner', 'admin'],
  'members:manage': ['owner', 'admin'],
  'integrations:manage': ['owner', 'admin'],
  'billing:view': ['owner'],
  'billing:manage': ['owner'],
  'permissions:manage': ['owner'],
  'domain:transfer': ['owner'],
  'workspace:delete': ['owner'],
};

export function hasWorkspacePermission(
  role: string | null | undefined,
  permission: WorkspacePermission
): boolean {
  if (!role) return false;
  const normalized = role.toLowerCase() as WorkspaceRole;
  const allowed = PERMISSION_ROLES[permission];
  return Boolean(allowed && allowed.includes(normalized));
}

export function assertWorkspacePermission(
  role: string | null | undefined,
  permission: WorkspacePermission
): { allowed: true } | { allowed: false; reason: string } {
  if (hasWorkspacePermission(role, permission)) {
    return { allowed: true };
  }
  const required = PERMISSION_ROLES[permission].join(', ');
  return {
    allowed: false,
    reason: `Forbidden: "${permission}" requires one of [${required}] workspace roles.`,
  };
}

/**
 * Centralized RBAC + ABAC default-deny policy evaluator.
 */
export function evaluateWorkspacePolicy(input: PolicyEvaluationInput): PolicyEvaluationResult {
  const role = (input.role || '').toLowerCase() as WorkspaceRole;
  if (!role) {
    return {
      allowed: false,
      deniedBy: 'membership',
      reason: 'Active workspace membership is required.',
    };
  }

  if (input.membershipStatus && input.membershipStatus !== 'active') {
    return {
      allowed: false,
      deniedBy: 'membership',
      reason: `Your workspace membership is currently ${input.membershipStatus}. Contact a workspace owner.`,
    };
  }

  // Owners always retain full authority
  if (role === 'owner') {
    return { allowed: true, deniedBy: null };
  }

  const custom = input.customPermissions || {};

  // Check website-level ABAC scope if assigned
  if (
    input.websiteId &&
    Array.isArray(custom.websiteIds) &&
    custom.websiteIds.length > 0 &&
    !custom.websiteIds.includes(input.websiteId)
  ) {
    return {
      allowed: false,
      deniedBy: 'website_scope',
      reason: 'Your account is not assigned access to this website.',
    };
  }

  // Explicit ABAC deny takes precedence
  if (Array.isArray(custom.deny) && custom.deny.includes(input.permission)) {
    return {
      allowed: false,
      deniedBy: 'abac_deny',
      reason: `Access to "${input.permission}" has been restricted by the workspace owner.`,
    };
  }

  // Explicit ABAC allow (only for non-owner-safeguard permissions)
  if (
    Array.isArray(custom.allow) &&
    custom.allow.includes(input.permission) &&
    !OWNER_SAFEGUARD_PERMISSIONS.has(input.permission)
  ) {
    return { allowed: true, deniedBy: null };
  }

  // Fall back to RBAC role defaults
  if (hasWorkspacePermission(role, input.permission)) {
    return { allowed: true, deniedBy: null };
  }

  return {
    allowed: false,
    deniedBy: 'rbac',
    reason: `Your workspace role (${role}) does not include "${input.permission}".`,
  };
}
