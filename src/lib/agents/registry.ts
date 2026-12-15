import type { AgentDefinition, AgentToolDefinition, AgentType } from './types';

export const AGENT_REGISTRY: Record<AgentType, AgentDefinition> = {
  orchestrator: {
    id: 'orchestrator',
    name: 'OverlaySEO Orchestrator',
    role: 'Central Strategy & Execution Coordinator',
    description: 'Understands your goal, selects specialist tools, verifies results, and coordinates approvals.',
    defaultTools: ['get_website_overview', 'crawl_page_metadata', 'analyze_aeo_geo_readiness', 'create_optimization_proposal'],
  },
  seo_strategy: {
    id: 'seo_strategy',
    name: 'SEO Strategy Agent',
    role: 'Keywords, Intent & Page Priority',
    description: 'Identifies keyword opportunities, content gaps, internal linking priorities, and page roadmaps.',
    defaultTools: ['get_website_overview', 'crawl_page_metadata', 'analyze_content_gaps', 'create_optimization_proposal'],
  },
  technical_seo: {
    id: 'technical_seo',
    name: 'Technical SEO Agent',
    role: 'Crawlability, Links, Schema & Canonicals',
    description: 'Inspects robots.txt, sitemap.xml, canonicals, HTTP statuses, broken links, and structured data.',
    defaultTools: ['get_website_overview', 'check_robots_and_sitemap', 'check_broken_links', 'crawl_page_metadata'],
  },
  content_intelligence: {
    id: 'content_intelligence',
    name: 'Content Intelligence Agent',
    role: 'Semantic Depth, Headings & Brand Voice',
    description: 'Evaluates page structure, heading hierarchy, word depth, and voice alignment without unnecessary rewrites.',
    defaultTools: ['get_website_overview', 'crawl_page_metadata', 'analyze_content_gaps', 'create_optimization_proposal'],
  },
  aeo: {
    id: 'aeo',
    name: 'AEO Agent',
    role: 'Answer Engine & Direct-Citation Readiness',
    description: 'Finds question opportunities, FAQ/schema gaps, and direct-answer structure.',
    defaultTools: ['get_website_overview', 'analyze_aeo_geo_readiness', 'crawl_page_metadata', 'create_optimization_proposal'],
  },
  geo: {
    id: 'geo',
    name: 'GEO & AI Search Agent',
    role: 'Entity Clarity & AI Crawler Access',
    description: 'Audits AI crawler access, entity consistency, and evidence-backed citation readiness.',
    defaultTools: ['get_website_overview', 'check_robots_and_sitemap', 'analyze_aeo_geo_readiness'],
  },
  competitor: {
    id: 'competitor',
    name: 'Competitor Intelligence Agent',
    role: 'Positioning & Topic Gap Analysis',
    description: 'Compares your pages against positioning benchmarks and distinguishes observed facts from hypotheses.',
    defaultTools: ['get_website_overview', 'analyze_content_gaps'],
  },
  growth: {
    id: 'growth',
    name: 'Website Growth Agent',
    role: 'Highest-Impact Conversion & Visibility Roadmap',
    description: 'Combines SEO, technical, AEO, and GEO findings into a prioritized business-goal roadmap.',
    defaultTools: ['get_website_overview', 'analyze_aeo_geo_readiness', 'analyze_content_gaps', 'create_optimization_proposal'],
  },
  internal_overlayseo: {
    id: 'internal_overlayseo',
    name: 'Internal OverlaySEO Agent',
    role: 'Self-Audit for overlayseo.affynk.com',
    description: 'Audits OverlaySEO’s own public routes, metadata, schema, robots.txt, and sitemap for organic discovery.',
    defaultTools: ['audit_internal_overlayseo'],
    internalOnly: true,
  },
};

export const TOOL_REGISTRY: Record<string, AgentToolDefinition> = {
  get_website_overview: {
    name: 'get_website_overview',
    description: 'Reads verified workspace website metadata, brand knowledge, and stored crawled pages.',
    requiredPermission: 'workspace:read',
    riskLevel: 'read',
    requiresApproval: false,
    idempotent: true,
    timeoutMs: 5000,
    maxRetries: 1,
  },
  crawl_page_metadata: {
    name: 'crawl_page_metadata',
    description: 'Fetches a live page on the workspace domain and inspects title, meta description, headings, canonicals, and JSON-LD.',
    requiredPermission: 'audit:run',
    riskLevel: 'read',
    requiresApproval: false,
    idempotent: true,
    timeoutMs: 15000,
    maxRetries: 1,
  },
  check_robots_and_sitemap: {
    name: 'check_robots_and_sitemap',
    description: 'Inspects /robots.txt (including AI crawler rules) and /sitemap.xml URL coverage.',
    requiredPermission: 'audit:run',
    riskLevel: 'read',
    requiresApproval: false,
    idempotent: true,
    timeoutMs: 15000,
    maxRetries: 1,
  },
  check_broken_links: {
    name: 'check_broken_links',
    description: 'Checks internal and external links on the target page for HTTP 4xx/5xx or unreachable targets.',
    requiredPermission: 'audit:run',
    riskLevel: 'read',
    requiresApproval: false,
    idempotent: true,
    timeoutMs: 20000,
    maxRetries: 0,
  },
  analyze_aeo_geo_readiness: {
    name: 'analyze_aeo_geo_readiness',
    description: 'Evaluates question headings, FAQ/Article/Organization JSON-LD, entity clarity, and AI crawler accessibility.',
    requiredPermission: 'audit:run',
    riskLevel: 'read',
    requiresApproval: false,
    idempotent: true,
    timeoutMs: 15000,
    maxRetries: 1,
  },
  analyze_content_gaps: {
    name: 'analyze_content_gaps',
    description: 'Compares target keywords and audience problems against discovered page titles, headings, and depth.',
    requiredPermission: 'workspace:read',
    riskLevel: 'read',
    requiresApproval: false,
    idempotent: true,
    timeoutMs: 8000,
    maxRetries: 1,
  },
  create_optimization_proposal: {
    name: 'create_optimization_proposal',
    description: 'Creates a before/after optimization proposal bound by a SHA-256 hash awaiting explicit user approval.',
    requiredPermission: 'content:write',
    riskLevel: 'draft',
    requiresApproval: true,
    idempotent: false,
    timeoutMs: 5000,
    maxRetries: 0,
  },
  apply_approved_optimization: {
    name: 'apply_approved_optimization',
    description: 'Applies an explicitly approved optimization draft to OverlaySEO-managed drafts and verifies state.',
    requiredPermission: 'content:write',
    riskLevel: 'mutate',
    requiresApproval: true,
    idempotent: true,
    timeoutMs: 8000,
    maxRetries: 0,
  },
  revert_optimization: {
    name: 'revert_optimization',
    description: 'Reverts a previously applied optimization back to its before_snapshot.',
    requiredPermission: 'content:write',
    riskLevel: 'mutate',
    requiresApproval: true,
    idempotent: true,
    timeoutMs: 8000,
    maxRetries: 0,
  },
  audit_internal_overlayseo: {
    name: 'audit_internal_overlayseo',
    description: 'Audits OverlaySEO’s own public routes, metadata, robots.txt, sitemap.xml, and structured data.',
    requiredPermission: 'workspace:rename',
    riskLevel: 'read',
    requiresApproval: false,
    idempotent: true,
    timeoutMs: 25000,
    maxRetries: 0,
  },
};

export function selectAgentForObjective(objective: string, requested?: string): AgentType {
  if (requested && requested in AGENT_REGISTRY) {
    return requested as AgentType;
  }
  const q = objective.toLowerCase();
  if (q.includes('internal') || q.includes('overlayseo.affynk.com')) return 'internal_overlayseo';
  if (q.includes('broken link') || q.includes('robots') || q.includes('sitemap') || q.includes('canonical') || q.includes('technical') || q.includes('schema')) {
    return 'technical_seo';
  }
  if (q.includes('aeo') || q.includes('faq') || q.includes('answer engine') || q.includes('question')) return 'aeo';
  if (q.includes('geo') || q.includes('perplexity') || q.includes('chatgpt') || q.includes('ai search') || q.includes('citation')) {
    return 'geo';
  }
  if (q.includes('competitor') || q.includes('compare')) return 'competitor';
  if (q.includes('content') || q.includes('rewrite') || q.includes('heading') || q.includes('copy')) return 'content_intelligence';
  if (q.includes('roadmap') || q.includes('growth') || q.includes('conversion')) return 'growth';
  if (q.includes('keyword') || q.includes('strategy') || q.includes('pricing')) return 'seo_strategy';
  return 'orchestrator';
}
