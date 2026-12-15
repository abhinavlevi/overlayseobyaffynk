export interface ReadinessInput {
  websiteConnected: boolean;
  websiteVerified?: boolean;
  businessDescription?: string;
  niche?: string;
  businessConfirmed?: boolean;
  primaryAudience?: string;
  customerProblemsCount?: number;
  audienceConfirmed?: boolean;
  toneStyle?: string;
  voiceConfirmed?: boolean;
  pagesCrawledCount?: number;
  sectionsAnalyzedCount?: number;
  targetKeywordsCount?: number;
  seoGoalsCount?: number;
  conversionGoal?: string;
  userFeedbackCount?: number;
}

export interface ReadinessDimension {
  key: string;
  label: string;
  weight: number;
  earned: number;
  status: 'complete' | 'partial' | 'missing';
  detail: string;
}

export interface ReadinessAssessment {
  overallScore: number;
  state: 'Learning' | 'Understanding' | 'Almost ready' | 'Optimization ready';
  optimizationUnlocked: boolean;
  dimensions: ReadinessDimension[];
  missingItems: string[];
}

export function calculateAIReadiness(input: ReadinessInput): ReadinessAssessment {
  const dims: ReadinessDimension[] = [];
  const missing: string[] = [];

  // 1. Business & niche understanding (15%)
  const hasBiz = Boolean(input.businessDescription && input.businessDescription.trim().length >= 25);
  const hasNiche = Boolean(input.niche && input.niche.trim().length >= 3);
  let bizEarned = 0;
  if (hasBiz && hasNiche) bizEarned = input.businessConfirmed ? 15 : 10;
  else if (hasBiz || hasNiche) bizEarned = 6;
  if (bizEarned < 15) missing.push('Confirm your business description and niche in Onboarding.');
  dims.push({
    key: 'business',
    label: 'Business & niche understanding',
    weight: 15,
    earned: bizEarned,
    status: bizEarned === 15 ? 'complete' : bizEarned > 0 ? 'partial' : 'missing',
    detail: input.businessConfirmed ? 'User-confirmed business & niche' : hasBiz ? 'Provided (needs confirmation)' : 'Not provided yet',
  });

  // 2. Audience understanding (15%)
  const hasAud = Boolean(input.primaryAudience && input.primaryAudience.trim().length >= 10);
  const hasProblems = (input.customerProblemsCount ?? 0) > 0;
  let audEarned = 0;
  if (hasAud && hasProblems) audEarned = input.audienceConfirmed ? 15 : 10;
  else if (hasAud) audEarned = 7;
  if (audEarned < 15) missing.push('Confirm who your customers are and what problems they are solving.');
  dims.push({
    key: 'audience',
    label: 'Audience understanding',
    weight: 15,
    earned: audEarned,
    status: audEarned === 15 ? 'complete' : audEarned > 0 ? 'partial' : 'missing',
    detail: input.audienceConfirmed ? 'User-confirmed audience profile' : hasAud ? 'Partially inferred' : 'Missing audience details',
  });

  // 3. Brand voice & tone (15%)
  const hasTone = Boolean(input.toneStyle && input.toneStyle.trim().length > 0);
  const voiceEarned = hasTone ? (input.voiceConfirmed ? 15 : 9) : 0;
  if (voiceEarned < 15) missing.push('Approve your brand voice and writing guidelines.');
  dims.push({
    key: 'voice',
    label: 'Brand voice & tone',
    weight: 15,
    earned: voiceEarned,
    status: voiceEarned === 15 ? 'complete' : voiceEarned > 0 ? 'partial' : 'missing',
    detail: input.voiceConfirmed ? `Confirmed (${input.toneStyle})` : hasTone ? 'Selected, awaiting review' : 'No voice selected',
  });

  // 4. Website crawl & page coverage (20%)
  const crawled = input.pagesCrawledCount ?? 0;
  let crawlEarned = 0;
  if (input.websiteConnected && crawled >= 5) crawlEarned = 20;
  else if (input.websiteConnected && crawled >= 1) crawlEarned = 14;
  else if (input.websiteConnected) crawlEarned = 4;
  if (crawlEarned < 20) missing.push('Run a website scan so OverlaySEO has live page coverage.');
  dims.push({
    key: 'crawl',
    label: 'Website crawl & coverage',
    weight: 20,
    earned: crawlEarned,
    status: crawlEarned === 20 ? 'complete' : crawlEarned > 0 ? 'partial' : 'missing',
    detail: crawled > 0 ? `${crawled} page(s) analyzed` : 'Website not crawled yet',
  });

  // 5. Content & section understanding (15%)
  const sections = input.sectionsAnalyzedCount ?? 0;
  const secEarned = sections >= 4 ? 15 : sections >= 1 ? 9 : 0;
  if (secEarned < 15) missing.push('Inspect page sections (header, hero, content, footer).');
  dims.push({
    key: 'sections',
    label: 'Content & section understanding',
    weight: 15,
    earned: secEarned,
    status: secEarned === 15 ? 'complete' : secEarned > 0 ? 'partial' : 'missing',
    detail: `${sections} section(s) mapped`,
  });

  // 6. SEO & keyword context (10%)
  const kwCount = input.targetKeywordsCount ?? 0;
  const goalsCount = input.seoGoalsCount ?? 0;
  const kwEarned = kwCount >= 2 && goalsCount >= 1 ? 10 : kwCount >= 1 || goalsCount >= 1 ? 5 : 0;
  if (kwEarned < 10) missing.push('Add target keywords and primary SEO objectives.');
  dims.push({
    key: 'seo',
    label: 'SEO & keyword context',
    weight: 10,
    earned: kwEarned,
    status: kwEarned === 10 ? 'complete' : kwEarned > 0 ? 'partial' : 'missing',
    detail: `${kwCount} target keyword(s), ${goalsCount} goal(s)`,
  });

  // 7. Goals & conversion understanding (5%)
  const goalEarned = input.conversionGoal && input.conversionGoal.trim().length >= 5 ? 5 : 0;
  if (goalEarned < 5) missing.push('Specify what visitors should do on your site (primary conversion goal).');
  dims.push({
    key: 'goals',
    label: 'Goals & conversion clarity',
    weight: 5,
    earned: goalEarned,
    status: goalEarned === 5 ? 'complete' : 'missing',
    detail: goalEarned === 5 ? input.conversionGoal! : 'No conversion goal set',
  });

  // 8. User validation & feedback (5%)
  const fbEarned = (input.userFeedbackCount ?? 0) >= 1 ? 5 : 0;
  if (fbEarned < 5) missing.push('Review or confirm your onboarding profile to reach 100%.');
  dims.push({
    key: 'feedback',
    label: 'User validation & feedback',
    weight: 5,
    earned: fbEarned,
    status: fbEarned === 5 ? 'complete' : 'missing',
    detail: fbEarned === 5 ? 'Validated by user' : 'Pending confirmation',
  });

  const overallScore = dims.reduce((sum, d) => sum + d.earned, 0);
  const state: ReadinessAssessment['state'] =
    overallScore >= 90
      ? 'Optimization ready'
      : overallScore >= 75
      ? 'Almost ready'
      : overallScore >= 50
      ? 'Understanding'
      : 'Learning';

  return {
    overallScore,
    state,
    optimizationUnlocked: overallScore >= 90,
    dimensions: dims,
    missingItems: missing,
  };
}
