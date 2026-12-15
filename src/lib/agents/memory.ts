import { createSupabaseServerClient } from '@/lib/supabase/server';
import type { MemorySourceType, WorkspaceAgentContext } from './types';
import { sanitizeUntrustedText } from './security';

export { sanitizeUntrustedText };

export async function retrieveWorkspaceContext(
  workspaceId: string
): Promise<WorkspaceAgentContext> {
  const supabase = await createSupabaseServerClient();

  const [
    { data: ws },
    { data: website },
    { data: brand },
    { data: audience },
    { data: pages },
    { data: audit },
    { data: memories },
  ] = await Promise.all([
    supabase
      .from('workspaces')
      .select('id, name, primary_root_domain')
      .eq('id', workspaceId)
      .maybeSingle(),
    supabase
      .from('websites')
      .select('id, root_url, domain, root_domain, name, verified')
      .eq('workspace_id', workspaceId)
      .order('updated_at', { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from('brand_profiles')
      .select('niche, description, tone_style, target_keywords')
      .eq('workspace_id', workspaceId)
      .order('updated_at', { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from('audience_profiles')
      .select('primary_audience, customer_problem')
      .eq('workspace_id', workspaceId)
      .order('updated_at', { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from('website_pages')
      .select('url, title, meta_description, h1_count, h2_count, word_count, status_code, schema_types')
      .eq('workspace_id', workspaceId)
      .order('last_crawled_at', { ascending: false })
      .limit(20),
    supabase
      .from('seo_audits')
      .select('overall_score, trad_score, aeo_score, geo_score, completed_at')
      .eq('workspace_id', workspaceId)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from('agent_memory')
      .select('id, memory_type, title, content, source_url, confidence, verified, created_at')
      .eq('workspace_id', workspaceId)
      .order('created_at', { ascending: false })
      .limit(25),
  ]);

  return {
    workspaceId,
    workspaceName: String(ws?.name || 'Workspace'),
    primaryRootDomain: (ws?.primary_root_domain as string | null) || null,
    websiteId: (website?.id as string | null) || null,
    websiteUrl: (website?.root_url as string | null) || null,
    websiteName: (website?.name as string | null) || null,
    domainVerified: Boolean(website?.verified),
    brandProfile: brand
      ? {
          niche: String(brand.niche || ''),
          description: String(brand.description || ''),
          toneStyle: String(brand.tone_style || 'professional'),
          targetKeywords: String(brand.target_keywords || ''),
        }
      : null,
    audienceProfile: audience
      ? {
          primaryAudience: String(audience.primary_audience || ''),
          customerProblem: String(audience.customer_problem || ''),
        }
      : null,
    recentPages: (pages || []).map((p) => ({
      url: String(p.url || ''),
      title: sanitizeUntrustedText(String(p.title || ''), 160),
      meta_description: sanitizeUntrustedText(String(p.meta_description || ''), 260),
      h1_count: Number(p.h1_count || 0),
      h2_count: Number(p.h2_count || 0),
      word_count: Number(p.word_count || 0),
      status_code: Number(p.status_code || 200),
      schema_types: Array.isArray(p.schema_types) ? p.schema_types.map(String) : [],
    })),
    latestAudit: audit
      ? {
          overall_score: Number(audit.overall_score || 0),
          trad_score: Number(audit.trad_score || 0),
          aeo_score: Number(audit.aeo_score || 0),
          geo_score: Number(audit.geo_score || 0),
          completed_at: String(audit.completed_at || ''),
        }
      : null,
    memories: (memories || []).map((m) => ({
      id: String(m.id),
      memory_type: (m.memory_type as MemorySourceType) || 'verified_fact',
      title: String(m.title || ''),
      content: String(m.content || ''),
      source_url: String(m.source_url || ''),
      confidence: Number(m.confidence || 0.9),
      verified: Boolean(m.verified),
      created_at: String(m.created_at || ''),
    })),
  };
}

export async function recordAgentMemory(input: {
  workspaceId: string;
  websiteId?: string | null;
  memoryType: MemorySourceType;
  title: string;
  content: string;
  sourceUrl?: string;
  confidence?: number;
  verified?: boolean;
}) {
  try {
    const supabase = await createSupabaseServerClient();
    await supabase.from('agent_memory').insert({
      workspace_id: input.workspaceId,
      website_id: input.websiteId || null,
      memory_type: input.memoryType,
      title: input.title.slice(0, 140),
      content: sanitizeUntrustedText(input.content, 800),
      source_url: (input.sourceUrl || '').slice(0, 300),
      confidence: input.confidence ?? 0.85,
      verified: Boolean(input.verified),
    });
  } catch {
    // Non-blocking telemetry/memory write
  }
}
