import type { WorkspacePermission } from '@/lib/saas/rbac';

export type AgentType =
  | 'orchestrator'
  | 'seo_strategy'
  | 'technical_seo'
  | 'content_intelligence'
  | 'aeo'
  | 'geo'
  | 'competitor'
  | 'growth'
  | 'internal_overlayseo';

export type AgentTaskStatus =
  | 'draft'
  | 'planning'
  | 'awaiting_approval'
  | 'approved'
  | 'queued'
  | 'running'
  | 'verifying'
  | 'completed'
  | 'partially_completed'
  | 'failed'
  | 'cancelled'
  | 'rejected';

export type AutonomyLevel = 1 | 2 | 3 | 4;

export type ToolRiskLevel = 'read' | 'draft' | 'mutate';

export type MemorySourceType =
  | 'verified_fact'
  | 'user_provided'
  | 'website_derived'
  | 'ai_hypothesis'
  | 'feedback';

export interface AgentEvidenceItem {
  label: string;
  url: string;
  source: MemorySourceType;
  timestamp: string;
  detail: string;
}

export interface AgentPlanStep {
  step: number;
  tool: string;
  reason: string;
  status: 'pending' | 'running' | 'done' | 'skipped' | 'failed';
}

export interface AgentStructuredOutput {
  summary: string;
  whatIFound: string[];
  whyItMatters: string[];
  whatIRecommend: string[];
  whatIWillDo: string[];
  whatNeedsApproval: string[];
  whatICompleted: string[];
  howIVerifiedIt: string[];
  aiGeneratedInsights: boolean;
}

export interface AgentToolDefinition {
  name: string;
  description: string;
  requiredPermission: WorkspacePermission;
  riskLevel: ToolRiskLevel;
  requiresApproval: boolean;
  idempotent: boolean;
  timeoutMs: number;
  maxRetries: number;
}

export interface AgentDefinition {
  id: AgentType;
  name: string;
  role: string;
  description: string;
  defaultTools: string[];
  internalOnly?: boolean;
}

export interface WorkspaceAgentContext {
  workspaceId: string;
  workspaceName: string;
  primaryRootDomain: string | null;
  websiteId: string | null;
  websiteUrl: string | null;
  websiteName: string | null;
  domainVerified: boolean;
  brandProfile: {
    niche: string;
    description: string;
    toneStyle: string;
    targetKeywords: string;
  } | null;
  audienceProfile: {
    primaryAudience: string;
    customerProblem: string;
  } | null;
  recentPages: Array<{
    url: string;
    title: string;
    meta_description: string;
    h1_count: number;
    h2_count: number;
    word_count: number;
    status_code: number;
    schema_types: string[];
  }>;
  latestAudit: {
    overall_score: number;
    trad_score: number;
    aeo_score: number;
    geo_score: number;
    completed_at: string;
  } | null;
  memories: Array<{
    id: string;
    memory_type: MemorySourceType;
    title: string;
    content: string;
    source_url: string;
    confidence: number;
    verified: boolean;
    created_at: string;
  }>;
}
