export interface PlanDefinition {
  id: string;
  name: string;
  maxWorkspaces: number;
  maxWebsites: number;
  maxMembers: number;
  maxPagesPerAudit: number;
  maxAiRequestsMonth: number;
  maxStorageMb: number;
  mcpEnabled: boolean;
}

export const DEFAULT_PLAN_CATALOG: Record<string, PlanDefinition> = {
  free: {
    id: 'free',
    name: 'Free',
    maxWorkspaces: 1,
    maxWebsites: 1,
    maxMembers: 1,
    maxPagesPerAudit: 10,
    maxAiRequestsMonth: 25,
    maxStorageMb: 50,
    mcpEnabled: false,
  },
  starter: {
    id: 'starter',
    name: 'Starter',
    maxWorkspaces: 3,
    maxWebsites: 1,
    maxMembers: 2,
    maxPagesPerAudit: 50,
    maxAiRequestsMonth: 150,
    maxStorageMb: 250,
    mcpEnabled: true,
  },
  growth: {
    id: 'growth',
    name: 'Growth',
    maxWorkspaces: 5,
    maxWebsites: 1,
    maxMembers: 5,
    maxPagesPerAudit: 150,
    maxAiRequestsMonth: 500,
    maxStorageMb: 1000,
    mcpEnabled: true,
  },
  pro: {
    id: 'pro',
    name: 'Pro',
    maxWorkspaces: 10,
    maxWebsites: 1,
    maxMembers: 10,
    maxPagesPerAudit: 250,
    maxAiRequestsMonth: 1000,
    maxStorageMb: 5000,
    mcpEnabled: true,
  },
  agency: {
    id: 'agency',
    name: 'Agency / Enterprise',
    maxWorkspaces: 50,
    maxWebsites: 1,
    maxMembers: 50,
    maxPagesPerAudit: 2500,
    maxAiRequestsMonth: 10000,
    maxStorageMb: 25000,
    mcpEnabled: true,
  },
};

export function nextUpgradePlan(planId: string): string | null {
  switch (planId) {
    case 'free':
      return 'Starter';
    case 'starter':
      return 'Growth';
    case 'growth':
      return 'Pro';
    case 'pro':
      return 'Agency / Enterprise';
    default:
      return null;
  }
}
