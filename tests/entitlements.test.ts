import test from 'node:test';
import assert from 'node:assert/strict';
import {
  hasWorkspacePermission,
  assertWorkspacePermission,
  evaluateWorkspacePolicy,
} from '../src/lib/saas/rbac.ts';
import { DEFAULT_PLAN_CATALOG, nextUpgradePlan } from '../src/lib/saas/planCatalog.ts';

test('RBAC enforces Owner, Admin, Editor, and Viewer boundaries', () => {
  // Viewer: read-only
  assert.equal(hasWorkspacePermission('viewer', 'workspace:read'), true);
  assert.equal(hasWorkspacePermission('viewer', 'audit:run'), false);
  assert.equal(hasWorkspacePermission('viewer', 'content:write'), false);
  assert.equal(hasWorkspacePermission('viewer', 'domain:verify'), false);
  assert.equal(hasWorkspacePermission('viewer', 'billing:manage'), false);

  // Editor: operational, not administrative or billing
  assert.equal(hasWorkspacePermission('editor', 'audit:run'), true);
  assert.equal(hasWorkspacePermission('editor', 'ai:run'), true);
  assert.equal(hasWorkspacePermission('editor', 'content:write'), true);
  assert.equal(hasWorkspacePermission('editor', 'domain:verify'), false);
  assert.equal(hasWorkspacePermission('editor', 'members:manage'), false);
  assert.equal(hasWorkspacePermission('editor', 'billing:manage'), false);

  // Admin: operational + domain/team management, not owner-only billing/transfer/delete
  assert.equal(hasWorkspacePermission('admin', 'domain:verify'), true);
  assert.equal(hasWorkspacePermission('admin', 'members:manage'), true);
  assert.equal(hasWorkspacePermission('admin', 'billing:manage'), false);
  assert.equal(hasWorkspacePermission('admin', 'domain:transfer'), false);
  assert.equal(hasWorkspacePermission('admin', 'workspace:delete'), false);

  // Owner: full access
  assert.equal(hasWorkspacePermission('owner', 'billing:manage'), true);
  assert.equal(hasWorkspacePermission('owner', 'domain:transfer'), true);
  assert.equal(hasWorkspacePermission('owner', 'workspace:delete'), true);

  const denied = assertWorkspacePermission('viewer', 'billing:manage');
  assert.equal(denied.allowed, false);
});

test('Plan catalog enforces Free=1 workspace and single root domain per workspace', () => {
  assert.equal(DEFAULT_PLAN_CATALOG.free.maxWorkspaces, 1);
  assert.equal(DEFAULT_PLAN_CATALOG.free.maxWebsites, 1);
  assert.equal(DEFAULT_PLAN_CATALOG.free.maxMembers, 1);
  assert.equal(DEFAULT_PLAN_CATALOG.free.mcpEnabled, false);

  assert.equal(DEFAULT_PLAN_CATALOG.starter.maxWorkspaces, 3);
  assert.equal(DEFAULT_PLAN_CATALOG.growth.maxWorkspaces, 5);
  assert.equal(DEFAULT_PLAN_CATALOG.pro.maxWorkspaces, 10);
  assert.equal(DEFAULT_PLAN_CATALOG.agency.maxWorkspaces, 50);

  assert.equal(nextUpgradePlan('free'), 'Starter');
  assert.equal(nextUpgradePlan('starter'), 'Growth');
  assert.equal(nextUpgradePlan('agency'), null);
});

test('ABAC policy engine enforces overrides, owner safeguards, suspended status, and website scope', () => {
  // Suspended member is denied even with editor role
  const suspended = evaluateWorkspacePolicy({
    role: 'editor',
    membershipStatus: 'suspended',
    permission: 'workspace:read',
  });
  assert.equal(suspended.allowed, false);
  assert.equal(suspended.deniedBy, 'membership');

  // Viewer granted reports:export via ABAC allow
  const viewerExport = evaluateWorkspacePolicy({
    role: 'viewer',
    membershipStatus: 'active',
    customPermissions: { allow: ['reports:export'] },
    permission: 'reports:export',
  });
  assert.equal(viewerExport.allowed, true);

  // Editor denied studio:access via ABAC deny
  const editorStudioDenied = evaluateWorkspacePolicy({
    role: 'editor',
    membershipStatus: 'active',
    customPermissions: { deny: ['studio:access'] },
    permission: 'studio:access',
  });
  assert.equal(editorStudioDenied.allowed, false);
  assert.equal(editorStudioDenied.deniedBy, 'abac_deny');

  // Owner safeguard permissions cannot be granted via ABAC allow
  const escalated = evaluateWorkspacePolicy({
    role: 'admin',
    membershipStatus: 'active',
    customPermissions: { allow: ['billing:manage', 'domain:transfer', 'workspace:delete'] },
    permission: 'billing:manage',
  });
  assert.equal(escalated.allowed, false);
  assert.equal(escalated.deniedBy, 'rbac');

  // Website-level ABAC scope
  const allowedSite = evaluateWorkspacePolicy({
    role: 'editor',
    membershipStatus: 'active',
    customPermissions: { websiteIds: ['site-1'] },
    permission: 'audit:run',
    websiteId: 'site-1',
  });
  assert.equal(allowedSite.allowed, true);

  const blockedSite = evaluateWorkspacePolicy({
    role: 'editor',
    membershipStatus: 'active',
    customPermissions: { websiteIds: ['site-1'] },
    permission: 'audit:run',
    websiteId: 'site-2',
  });
  assert.equal(blockedSite.allowed, false);
  assert.equal(blockedSite.deniedBy, 'website_scope');
});
