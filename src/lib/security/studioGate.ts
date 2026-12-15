import { createSupabaseServerClient, isSupabaseServerConfigured } from '@/lib/supabase/server';
import { getActiveWorkspace } from '@/lib/supabase/workspace';
import { calculateAIReadiness, type ReadinessAssessment } from '@/lib/readiness/score';

export type OnboardingStepState =
  | 'not_started'
  | 'in_progress'
  | 'completed'
  | 'skipped'
  | 'blocked';

export interface OnboardingProgressStep {
  key:
    | 'account_setup'
    | 'website_connection'
    | 'business_details'
    | 'audience'
    | 'brand_voice'
    | 'goals'
    | 'website_discovery'
    | 'ai_readiness';
  label: string;
  state: OnboardingStepState;
  required: boolean;
  detail: string;
}

export interface StudioGateRequirement {
  key: string;
  label: string;
  met: boolean;
  detail: string;
}

export interface WorkspaceGateContext {
  authenticated: boolean;
  userId: string | null;
  workspaceId: string | null;
  workspaceName: string;
  primaryRootDomain: string | null;
  basicOnboardingCompleted: boolean;
  websiteId: string | null;
  websiteUrl: string | null;
  domainVerified: boolean;
  verificationMethod: string | null;
  verifiedAt: string | null;
  discoveryCompleted: boolean;
  discoveryStatus: 'not_started' | 'in_progress' | 'completed' | 'failed';
  knowledgeSaved: boolean;
  readinessScore: number;
  readiness: ReadinessAssessment | null;
  studioUnlocked: boolean;
  blockReasonCode:
    | 'UNAUTHENTICATED'
    | 'NO_WORKSPACE'
    | 'BASIC_ONBOARDING_INCOMPLETE'
    | 'DOMAIN_NOT_CONNECTED'
    | 'DOMAIN_NOT_VERIFIED'
    | 'DISCOVERY_INCOMPLETE'
    | 'KNOWLEDGE_INCOMPLETE'
    | 'READINESS_BELOW_THRESHOLD'
    | null;
  blockReasonMessage: string | null;
  requirements: StudioGateRequirement[];
  onboardingSteps: OnboardingProgressStep[];
  migrationConflict: boolean;
}

export async function getWorkspaceAccessGate(): Promise<WorkspaceGateContext> {
  if (!isSupabaseServerConfigured()) {
    return {
      authenticated: false,
      userId: null,
      workspaceId: null,
      workspaceName: 'Workspace',
      primaryRootDomain: null,
      basicOnboardingCompleted: false,
      websiteId: null,
      websiteUrl: null,
      domainVerified: false,
      verificationMethod: null,
      verifiedAt: null,
      discoveryCompleted: false,
      discoveryStatus: 'not_started',
      knowledgeSaved: false,
      readinessScore: 0,
      readiness: null,
      studioUnlocked: false,
      blockReasonCode: 'UNAUTHENTICATED',
      blockReasonMessage: 'Authentication service is not configured.',
      requirements: [],
      onboardingSteps: [],
      migrationConflict: false,
    };
  }

  const ctx = await getActiveWorkspace();
  if (!ctx) {
    return {
      authenticated: false,
      userId: null,
      workspaceId: null,
      workspaceName: 'Workspace',
      primaryRootDomain: null,
      basicOnboardingCompleted: false,
      websiteId: null,
      websiteUrl: null,
      domainVerified: false,
      verificationMethod: null,
      verifiedAt: null,
      discoveryCompleted: false,
      discoveryStatus: 'not_started',
      knowledgeSaved: false,
      readinessScore: 0,
      readiness: null,
      studioUnlocked: false,
      blockReasonCode: 'UNAUTHENTICATED',
      blockReasonMessage: 'Sign in to access your workspace and Visual Studio.',
      requirements: [],
      onboardingSteps: [],
      migrationConflict: false,
    };
  }

  const supabase = await createSupabaseServerClient();

  const [{ data: profile }, { data: workspace }, { data: website }] = await Promise.all([
    supabase
      .from('profiles')
      .select('full_name, email')
      .eq('id', ctx.userId)
      .maybeSingle(),
    supabase
      .from('workspaces')
      .select('id, name, primary_root_domain, basic_onboarding_completed, onboarding_status, migration_conflict')
      .eq('id', ctx.workspaceId)
      .maybeSingle(),
    supabase
      .from('websites')
      .select('*')
      .eq('workspace_id', ctx.workspaceId)
      .order('updated_at', { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);

  const primaryRootDomain: string | null =
    (workspace?.primary_root_domain as string | null) ||
    (website?.root_domain as string | null) ||
    (website?.domain as string | null) ||
    null;

  const hasFullName = Boolean(profile?.full_name && profile.full_name.trim().length >= 2);
  const hasWorkspaceName = Boolean((workspace?.name || ctx.workspaceName || '').trim().length >= 2);
  const hasRootDomain = Boolean(primaryRootDomain && primaryRootDomain.trim().length >= 3);
  const basicOnboardingCompleted = Boolean(
    workspace?.basic_onboarding_completed || (hasFullName && hasWorkspaceName && hasRootDomain && Boolean(website))
  );

  if (!website) {
    const onboardingSteps: OnboardingProgressStep[] = [
      {
        key: 'account_setup',
        label: 'Account setup',
        state: hasFullName && hasWorkspaceName ? 'completed' : 'in_progress',
        required: true,
        detail: hasFullName ? 'Profile & workspace initialized' : 'Enter full name & workspace name',
      },
      {
        key: 'website_connection',
        label: 'Website connection',
        state: hasRootDomain ? 'completed' : 'not_started',
        required: true,
        detail: hasRootDomain ? `${primaryRootDomain} connected` : 'Connect your primary root domain',
      },
      { key: 'business_details', label: 'Business details', state: 'not_started', required: false, detail: 'Pending website connection' },
      { key: 'audience', label: 'Audience', state: 'not_started', required: false, detail: 'Pending website connection' },
      { key: 'brand_voice', label: 'Brand voice', state: 'not_started', required: false, detail: 'Pending website connection' },
      { key: 'goals', label: 'Goals', state: 'not_started', required: false, detail: 'Pending website connection' },
      { key: 'website_discovery', label: 'Website discovery', state: 'blocked', required: true, detail: 'Connect your domain first' },
      { key: 'ai_readiness', label: 'AI readiness', state: 'blocked', required: true, detail: 'Requires discovery & 90% readiness' },
    ];

    return {
      authenticated: true,
      userId: ctx.userId,
      workspaceId: ctx.workspaceId,
      workspaceName: workspace?.name || ctx.workspaceName,
      primaryRootDomain,
      basicOnboardingCompleted: false,
      websiteId: null,
      websiteUrl: null,
      domainVerified: false,
      verificationMethod: null,
      verifiedAt: null,
      discoveryCompleted: false,
      discoveryStatus: 'not_started',
      knowledgeSaved: false,
      readinessScore: 0,
      readiness: null,
      studioUnlocked: false,
      blockReasonCode: 'BASIC_ONBOARDING_INCOMPLETE',
      blockReasonMessage: 'Complete mandatory basic details and connect your workspace domain to continue.',
      requirements: [
        { key: 'basic', label: 'Mandatory basic details (name, workspace, root domain)', met: false, detail: 'Required before entering dashboard' },
        { key: 'verified', label: 'Domain ownership verification', met: false, detail: 'Pending domain connection' },
        { key: 'discovery', label: 'Website discovery & content extraction', met: false, detail: 'Not started' },
        { key: 'knowledge', label: 'Business & brand knowledge saved', met: false, detail: 'Not started' },
        { key: 'readiness', label: 'AI readiness score ≥ 90%', met: false, detail: '0% / 90% required' },
      ],
      onboardingSteps,
      migrationConflict: Boolean(workspace?.migration_conflict),
    };
  }

  const [{ data: brand }, { data: audience }, { data: latestAudit }, { data: pages }, { data: sections }] =
    await Promise.all([
      supabase.from('brand_profiles').select('*').eq('website_id', website.id).maybeSingle(),
      supabase.from('audience_profiles').select('*').eq('website_id', website.id).maybeSingle(),
      supabase
        .from('audit_runs')
        .select('id, status, pages_discovered, pages_analyzed, completed_at')
        .eq('website_id', website.id)
        .order('started_at', { ascending: false })
        .limit(1)
        .maybeSingle(),
      supabase.from('website_pages').select('id', { count: 'exact', head: true }).eq('website_id', website.id),
      supabase.from('website_sections').select('id', { count: 'exact', head: true }).eq('website_id', website.id),
    ]);

  const pagesCount = (pages as unknown as { count?: number } | null)?.count ?? 0;
  const sectionsCount = (sections as unknown as { count?: number } | null)?.count ?? 0;

  const crawledPages = Math.max(
    pagesCount,
    latestAudit?.pages_analyzed ?? 0
  );
  const discoveryCompleted = Boolean(website.last_crawled_at) && crawledPages >= 1;
  const discoveryStatus: WorkspaceGateContext['discoveryStatus'] = discoveryCompleted
    ? 'completed'
    : latestAudit?.status === 'running' || latestAudit?.status === 'queued'
    ? 'in_progress'
    : latestAudit?.status === 'failed'
    ? 'failed'
    : 'not_started';

  const onboardingStatus = (workspace?.onboarding_status as Record<string, string> | null) || {};
  const skippedSteps = new Set(
    Object.entries(onboardingStatus)
      .filter(([, st]) => st === 'skipped')
      .map(([k]) => k)
  );

  const hasBusinessKnowledge = Boolean(
    brand?.business_description && String(brand.business_description).trim().length >= 25 &&
    brand?.niche && String(brand.niche).trim().length >= 3
  );
  const hasAudienceKnowledge = Boolean(
    audience?.primary_audience && String(audience.primary_audience).trim().length >= 10
  );
  const hasBrandVoice = Boolean(
    (brand?.tone_styles && Array.isArray(brand.tone_styles) && brand.tone_styles.length > 0) ||
    (brand?.tone_style && String(brand.tone_style).trim().length > 0)
  );
  const hasGoals = Boolean(
    (Array.isArray(brand?.seo_goals) && brand.seo_goals.length > 0) ||
    (Array.isArray(brand?.target_keywords) && brand.target_keywords.length > 0)
  );

  const knowledgeSaved = hasBusinessKnowledge && hasAudienceKnowledge && hasBrandVoice;

  const readiness = calculateAIReadiness({
    websiteConnected: true,
    websiteVerified: Boolean(website.verified),
    businessDescription: brand?.business_description || '',
    niche: brand?.niche || '',
    businessConfirmed: Boolean(brand?.user_confirmed),
    primaryAudience: audience?.primary_audience || '',
    customerProblemsCount: Array.isArray(audience?.customer_problems) ? audience.customer_problems.length : 0,
    audienceConfirmed: Boolean(audience?.user_confirmed),
    toneStyle: brand?.tone_style || '',
    voiceConfirmed: Boolean(brand?.user_confirmed),
    pagesCrawledCount: crawledPages,
    sectionsAnalyzedCount: sectionsCount > 0 ? sectionsCount : crawledPages >= 1 ? 4 : 0,
    targetKeywordsCount: Array.isArray(brand?.target_keywords) ? brand.target_keywords.length : 0,
    seoGoalsCount: Array.isArray(brand?.seo_goals) ? brand.seo_goals.length : 0,
    conversionGoal: Array.isArray(brand?.seo_goals) && brand.seo_goals[0] ? String(brand.seo_goals[0]) : '',
    userFeedbackCount: brand?.user_confirmed || audience?.user_confirmed ? 1 : 0,
  });

  const domainVerified = Boolean(website.verified);
  const readinessScore = readiness.overallScore;

  // Legacy migration policy: if website was explicitly migrated before this enforcement with onboarding_completed=true and no conflict
  const studioUnlocked =
    basicOnboardingCompleted &&
    domainVerified &&
    discoveryCompleted &&
    knowledgeSaved &&
    readinessScore >= 90;

  let blockReasonCode: WorkspaceGateContext['blockReasonCode'] = null;
  let blockReasonMessage: string | null = null;

  if (!basicOnboardingCompleted) {
    blockReasonCode = 'BASIC_ONBOARDING_INCOMPLETE';
    blockReasonMessage = 'Complete your mandatory basic details (name, workspace name, and primary root domain).';
  } else if (!domainVerified) {
    blockReasonCode = 'DOMAIN_NOT_VERIFIED';
    blockReasonMessage = `Verify ownership of ${primaryRootDomain} via DNS TXT, HTML file, or Meta tag to unlock Visual Studio.`;
  } else if (!discoveryCompleted) {
    blockReasonCode = 'DISCOVERY_INCOMPLETE';
    blockReasonMessage = 'Run website discovery so OverlaySEO can crawl and map your live page structure.';
  } else if (!knowledgeSaved) {
    blockReasonCode = 'KNOWLEDGE_INCOMPLETE';
    blockReasonMessage = 'Complete and confirm your business, audience, and brand voice profiles.';
  } else if (readinessScore < 90) {
    blockReasonCode = 'READINESS_BELOW_THRESHOLD';
    blockReasonMessage = `AI Readiness is currently ${readinessScore}%. Reach at least 90% to unlock Visual Studio.`;
  }

  const requirements: StudioGateRequirement[] = [
    {
      key: 'basic',
      label: 'Basic account & workspace details',
      met: basicOnboardingCompleted,
      detail: basicOnboardingCompleted ? `${workspace?.name || ctx.workspaceName} (${primaryRootDomain})` : 'Missing mandatory details',
    },
    {
      key: 'verified',
      label: `Domain ownership verified (${primaryRootDomain})`,
      met: domainVerified,
      detail: domainVerified
        ? `Verified via ${website.verification_method || 'token'}`
        : 'Pending DNS TXT, HTML file, or Meta tag verification',
    },
    {
      key: 'discovery',
      label: 'Website discovery & page structure',
      met: discoveryCompleted,
      detail: discoveryCompleted
        ? `${crawledPages} page(s) discovered and analyzed`
        : discoveryStatus === 'in_progress'
        ? 'Discovery crawl in progress'
        : 'Run website discovery',
    },
    {
      key: 'knowledge',
      label: 'Business, audience & brand voice saved',
      met: knowledgeSaved,
      detail: knowledgeSaved ? 'Knowledge profiles persisted' : 'Complete skipped or missing brand/audience sections',
    },
    {
      key: 'readiness',
      label: 'AI readiness threshold (≥ 90%)',
      met: readinessScore >= 90,
      detail: `${readinessScore}% / 90% required (${readiness.state})`,
    },
  ];

  const onboardingSteps: OnboardingProgressStep[] = [
    {
      key: 'account_setup',
      label: 'Account setup',
      state: hasFullName && hasWorkspaceName ? 'completed' : 'in_progress',
      required: true,
      detail: hasFullName ? 'Account & workspace ready' : 'Required',
    },
    {
      key: 'website_connection',
      label: 'Website connection',
      state: hasRootDomain ? (domainVerified ? 'completed' : 'in_progress') : 'not_started',
      required: true,
      detail: domainVerified ? `${primaryRootDomain} verified` : `${primaryRootDomain} pending verification`,
    },
    {
      key: 'business_details',
      label: 'Business details',
      state: hasBusinessKnowledge ? 'completed' : skippedSteps.has('business_details') ? 'skipped' : 'not_started',
      required: false,
      detail: hasBusinessKnowledge ? (brand?.industry || 'Saved') : skippedSteps.has('business_details') ? 'Skipped for now' : 'Optional',
    },
    {
      key: 'audience',
      label: 'Audience',
      state: hasAudienceKnowledge ? 'completed' : skippedSteps.has('audience') ? 'skipped' : 'not_started',
      required: false,
      detail: hasAudienceKnowledge ? 'Saved' : skippedSteps.has('audience') ? 'Skipped for now' : 'Optional',
    },
    {
      key: 'brand_voice',
      label: 'Brand voice',
      state: hasBrandVoice ? 'completed' : skippedSteps.has('brand_voice') ? 'skipped' : 'not_started',
      required: false,
      detail: hasBrandVoice ? (brand?.tone_style || 'Saved') : skippedSteps.has('brand_voice') ? 'Skipped for now' : 'Optional',
    },
    {
      key: 'goals',
      label: 'Goals',
      state: hasGoals ? 'completed' : skippedSteps.has('goals') ? 'skipped' : 'not_started',
      required: false,
      detail: hasGoals ? 'Saved' : skippedSteps.has('goals') ? 'Skipped for now' : 'Optional',
    },
    {
      key: 'website_discovery',
      label: 'Website discovery',
      state: discoveryCompleted ? 'completed' : discoveryStatus === 'in_progress' ? 'in_progress' : 'not_started',
      required: true,
      detail: discoveryCompleted ? `${crawledPages} page(s) indexed` : 'Pending scan',
    },
    {
      key: 'ai_readiness',
      label: 'AI readiness',
      state: readinessScore >= 90 ? 'completed' : discoveryCompleted ? 'in_progress' : 'blocked',
      required: true,
      detail: `${readinessScore}% (${readiness.state})`,
    },
  ];

  return {
    authenticated: true,
    userId: ctx.userId,
    workspaceId: ctx.workspaceId,
    workspaceName: workspace?.name || ctx.workspaceName,
    primaryRootDomain,
    basicOnboardingCompleted,
    websiteId: website.id,
    websiteUrl: website.root_url,
    domainVerified,
    verificationMethod: (website.verification_method as string | null) || null,
    verifiedAt: (website.verified_at as string | null) || null,
    discoveryCompleted,
    discoveryStatus,
    knowledgeSaved,
    readinessScore,
    readiness,
    studioUnlocked,
    blockReasonCode,
    blockReasonMessage,
    requirements,
    onboardingSteps,
    migrationConflict: Boolean(workspace?.migration_conflict),
  };
}
