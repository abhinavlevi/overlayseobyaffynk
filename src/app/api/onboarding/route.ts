import { NextResponse } from 'next/server';
import crypto from 'node:crypto';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { getActiveWorkspace } from '@/lib/supabase/workspace';
import { calculateAIReadiness } from '@/lib/readiness/score';
import { checkRateLimit, getClientScopeKey } from '@/lib/security/rateLimit';
import { parseWorkspaceDomain, isUrlAllowedForWorkspaceDomain } from '@/lib/security/domainGuard';
import { getWorkspaceAccessGate } from '@/lib/security/studioGate';
import { assertWorkspacePermission } from '@/lib/saas/rbac';

export async function GET() {
  try {
    const ctx = await getActiveWorkspace();
    if (!ctx) {
      return NextResponse.json({ authenticated: false, error: 'Unauthorized' }, { status: 401 });
    }

    const supabase = await createSupabaseServerClient();

    const [{ data: profile }, { data: workspace }, { data: website }, gate] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', ctx.userId).maybeSingle(),
      supabase.from('workspaces').select('*').eq('id', ctx.workspaceId).maybeSingle(),
      supabase
        .from('websites')
        .select('*')
        .eq('workspace_id', ctx.workspaceId)
        .order('updated_at', { ascending: false })
        .limit(1)
        .maybeSingle(),
      getWorkspaceAccessGate(),
    ]);

    const firstName = (profile?.full_name || ctx.email.split('@')[0] || '').split(/\s+/)[0] || '';

    if (!website) {
      return NextResponse.json({
        authenticated: true,
        userFirstName: firstName,
        profile,
        workspace,
        workspaceId: ctx.workspaceId,
        workspaceName: workspace?.name || ctx.workspaceName,
        website: null,
        brand: null,
        audience: null,
        readiness: null,
        gate,
      });
    }

    const [{ data: brand }, { data: audience }, { data: readiness }, { data: latestAudit }] =
      await Promise.all([
        supabase.from('brand_profiles').select('*').eq('website_id', website.id).maybeSingle(),
        supabase.from('audience_profiles').select('*').eq('website_id', website.id).maybeSingle(),
        supabase
          .from('ai_readiness_assessments')
          .select('*')
          .eq('website_id', website.id)
          .order('updated_at', { ascending: false })
          .limit(1)
          .maybeSingle(),
        supabase
          .from('audit_runs')
          .select('*')
          .eq('website_id', website.id)
          .order('started_at', { ascending: false })
          .limit(1)
          .maybeSingle(),
      ]);

    return NextResponse.json({
      authenticated: true,
      userFirstName: firstName,
      profile,
      workspace,
      workspaceId: ctx.workspaceId,
      workspaceName: workspace?.name || ctx.workspaceName,
      website,
      brand,
      audience,
      readiness,
      latestAudit,
      gate,
    });
  } catch (err) {
    return NextResponse.json(
      {
        authenticated: false,
        error: err instanceof Error ? err.message : 'Failed to load onboarding state',
      },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const ctx = await getActiveWorkspace();
    if (!ctx) {
      return NextResponse.json(
        {
          ok: false,
          authenticated: false,
          error: 'Sign in to save your website profile to Supabase.',
        },
        { status: 401 }
      );
    }

    const perm = assertWorkspacePermission(ctx.role, 'content:write');
    if (!perm.allowed) {
      return NextResponse.json({ ok: false, error: perm.reason }, { status: 403 });
    }

    const rl = await checkRateLimit({
      scopeKey: getClientScopeKey(req, ctx.userId),
      endpoint: '/api/onboarding',
      limit: 60,
      windowSeconds: 60,
    });
    if (!rl.allowed) {
      return NextResponse.json(
        { ok: false, error: 'Too many onboarding updates. Please wait a minute.' },
        { status: 429 }
      );
    }

    const body = await req.json();
    const action = String(body?.action || 'save_step') as
      | 'save_basic'
      | 'save_step'
      | 'skip_remaining';

    const supabase = await createSupabaseServerClient();

    const [{ data: profile }, { data: workspace }] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', ctx.userId).maybeSingle(),
      supabase.from('workspaces').select('*').eq('id', ctx.workspaceId).maybeSingle(),
    ]);

    const fullName = String(body?.fullName ?? profile?.full_name ?? '').trim();
    const workspaceName = String(body?.workspaceName ?? workspace?.name ?? ctx.workspaceName).trim();
    const rawUrl = String(body?.websiteUrl || '').trim();

    if (!rawUrl) {
      return NextResponse.json(
        { ok: false, error: 'Primary website URL is required.' },
        { status: 400 }
      );
    }

    let parsedDomain;
    try {
      parsedDomain = parseWorkspaceDomain(rawUrl);
    } catch (err) {
      return NextResponse.json(
        { ok: false, error: err instanceof Error ? err.message : 'Enter a valid website URL.' },
        { status: 400 }
      );
    }

    // Enforce mandatory basic details on save_basic or when basic_onboarding_completed is not yet true
    if (action === 'save_basic' || !workspace?.basic_onboarding_completed) {
      if (fullName.length < 2) {
        return NextResponse.json(
          { ok: false, error: 'Full name is required to set up your account.' },
          { status: 400 }
        );
      }
      if (workspaceName.length < 2) {
        return NextResponse.json(
          { ok: false, error: 'Workspace name is required.' },
          { status: 400 }
        );
      }
    }

    // Enforce one root domain per workspace
    const existingRoot = (workspace?.primary_root_domain as string | null) || null;
    if (existingRoot) {
      const domainMatch = isUrlAllowedForWorkspaceDomain(rawUrl, existingRoot);
      if (!domainMatch.allowed) {
        return NextResponse.json(
          {
            ok: false,
            code: 'DOMAIN_LOCKED_TO_WORKSPACE',
            error: domainMatch.reason,
          },
          { status: 409 }
        );
      }
    }

    // Update profile fields when provided
    const profilePatch: Record<string, string> = {};
    if (fullName) profilePatch.full_name = fullName.slice(0, 120);
    if (body?.company !== undefined) profilePatch.company = String(body.company || '').trim().slice(0, 120);
    if (body?.jobTitle !== undefined) profilePatch.job_title = String(body.jobTitle || '').trim().slice(0, 120);
    if (body?.country !== undefined) profilePatch.country = String(body.country || '').trim().slice(0, 60);
    if (body?.timezone !== undefined) profilePatch.timezone = String(body.timezone || 'UTC').trim().slice(0, 60);

    if (Object.keys(profilePatch).length > 0) {
      await supabase.from('profiles').update(profilePatch).eq('id', ctx.userId);
    }

    // Track step states in onboarding_status
    const prevStatus = (workspace?.onboarding_status as Record<string, string> | null) || {};
    const nextStatus: Record<string, string> = {
      ...prevStatus,
      account_setup: 'completed',
      website_connection: 'completed',
    };

    const businessDesc = String(body?.businessDescription || '').trim();
    const nicheVal = String(body?.niche || '').trim();
    const primaryAudience = String(body?.primaryAudience || '').trim();
    const customerProb = String(body?.customerProblem || '').trim();
    const seoGoals = Array.isArray(body?.seoGoals)
      ? body.seoGoals.filter((s: unknown) => typeof s === 'string' && s.trim())
      : body?.conversionGoal
      ? [String(body.conversionGoal)]
      : [];
    const kwList = Array.isArray(body?.targetKeywords)
      ? body.targetKeywords.filter((s: unknown) => typeof s === 'string' && s.trim())
      : String(body?.targetKeywords || '')
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);
    const competitors = Array.isArray(body?.competitors)
      ? body.competitors.filter((s: unknown) => typeof s === 'string' && s.trim())
      : [];
    const priorityPages = Array.isArray(body?.priorityPages)
      ? body.priorityPages.filter((s: unknown) => typeof s === 'string' && s.trim())
      : String(body?.priorityPages || '')
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);
    const toneStyles =
      Array.isArray(body?.toneStyles) && body.toneStyles.length > 0
        ? body.toneStyles
        : body?.toneStyle
        ? [String(body.toneStyle)]
        : [];
    const confirmed = Boolean(body?.confirmed);

    if (businessDesc.length >= 25 && nicheVal.length >= 3) {
      nextStatus.business_details = 'completed';
    } else if (action === 'skip_remaining' && nextStatus.business_details !== 'completed') {
      nextStatus.business_details = 'skipped';
    }

    if (primaryAudience.length >= 10) {
      nextStatus.audience = 'completed';
    } else if (action === 'skip_remaining' && nextStatus.audience !== 'completed') {
      nextStatus.audience = 'skipped';
    }

    if (toneStyles.length > 0) {
      nextStatus.brand_voice = 'completed';
    } else if (action === 'skip_remaining' && nextStatus.brand_voice !== 'completed') {
      nextStatus.brand_voice = 'skipped';
    }

    if (seoGoals.length > 0 || kwList.length > 0) {
      nextStatus.goals = 'completed';
    } else if (action === 'skip_remaining' && nextStatus.goals !== 'completed') {
      nextStatus.goals = 'skipped';
    }

    const { error: wsUpdErr } = await supabase
      .from('workspaces')
      .update({
        name: workspaceName.slice(0, 80),
        primary_root_domain: existingRoot || parsedDomain.rootDomain,
        basic_onboarding_completed: true,
        onboarding_status: nextStatus,
      })
      .eq('id', ctx.workspaceId);

    if (wsUpdErr) {
      await supabase
        .from('workspaces')
        .update({ name: workspaceName.slice(0, 80) })
        .eq('id', ctx.workspaceId);
    }

    const { data: existingSite } = await supabase
      .from('websites')
      .select('id, verification_token, verified, last_crawled_at')
      .eq('workspace_id', ctx.workspaceId)
      .order('updated_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    let websiteId = existingSite?.id as string | undefined;
    const verificationToken =
      existingSite?.verification_token || crypto.randomBytes(16).toString('hex');

    const baseWebsiteFields = {
      root_url: parsedDomain.origin,
      domain: parsedDomain.hostname,
      name: String(body?.websiteName || parsedDomain.rootDomain).slice(0, 80),
      site_title: String(body?.siteTitle || '').slice(0, 140),
      favicon_url: String(body?.faviconUrl || ''),
      detected_platform: String(body?.detectedPlatform || ''),
      primary_country: String(body?.primaryCountry || body?.country || 'US'),
      primary_language: String(body?.primaryLanguage || 'en'),
      onboarding_step: typeof body?.onboardingStep === 'number' ? body.onboardingStep : 0,
      onboarding_completed: action === 'skip_remaining' ? false : Boolean(body?.onboardingCompleted),
      priority_pages: priorityPages,
      verification_token: verificationToken,
    };

    const websiteFields = {
      ...baseWebsiteFields,
      root_domain: parsedDomain.rootDomain,
    };

    if (websiteId) {
      let { error: updErr } = await supabase.from('websites').update(websiteFields).eq('id', websiteId);
      if (updErr && (updErr.message?.includes('root_domain') || updErr.code === 'PGRST204' || updErr.code === '42703')) {
        const retry = await supabase.from('websites').update(baseWebsiteFields).eq('id', websiteId);
        updErr = retry.error;
      }
      if (updErr) throw updErr;
    } else {
      let { data: inserted, error: insErr } = await supabase
        .from('websites')
        .insert({
          workspace_id: ctx.workspaceId,
          ...websiteFields,
        })
        .select('id')
        .single();
      if (insErr && (insErr.message?.includes('root_domain') || insErr.code === 'PGRST204' || insErr.code === '42703')) {
        const retry = await supabase
          .from('websites')
          .insert({
            workspace_id: ctx.workspaceId,
            ...baseWebsiteFields,
          })
          .select('id')
          .single();
        inserted = retry.data;
        insErr = retry.error;
      }
      if (insErr || !inserted) throw insErr || new Error('Failed to create website record.');
      websiteId = inserted.id;
    }

    // Run brand, audience, and readiness upserts in parallel (cuts 3 sequential round-trips to 1)
    const pagesCrawled = Number(body?.pagesCrawled || 0);
    const assessment = calculateAIReadiness({
      websiteConnected: true,
      websiteVerified: Boolean(existingSite?.verified),
      businessDescription: businessDesc,
      niche: nicheVal,
      businessConfirmed: confirmed && businessDesc.length >= 25,
      primaryAudience,
      customerProblemsCount: customerProb ? 1 : 0,
      audienceConfirmed: confirmed && primaryAudience.length >= 10,
      toneStyle: toneStyles[0] || '',
      voiceConfirmed: confirmed && toneStyles.length > 0,
      pagesCrawledCount: pagesCrawled,
      sectionsAnalyzedCount: pagesCrawled > 0 ? 4 : 0,
      targetKeywordsCount: kwList.length,
      seoGoalsCount: seoGoals.length,
      conversionGoal: seoGoals[0] || '',
      userFeedbackCount: confirmed ? 1 : 0,
    });

    await Promise.all([
      supabase.from('brand_profiles').upsert(
        {
          website_id: websiteId,
          business_description: businessDesc,
          value_proposition: String(body?.differentiators || ''),
          industry: String(body?.industry || nicheVal),
          niche: nicheVal,
          products_services: String(body?.offerings || ''),
          tone_style: toneStyles[0] || '',
          tone_styles: toneStyles,
          content_length_preference: ['short', 'balanced', 'detailed'].includes(
            body?.contentLengthPreference
          )
            ? body.contentLengthPreference
            : 'balanced',
          preferred_vocabulary: Array.isArray(body?.preferredVocabulary) ? body.preferredVocabulary : [],
          avoid_phrases: Array.isArray(body?.avoidPhrases) ? body.avoidPhrases : [],
          seo_goals: seoGoals,
          target_keywords: kwList,
          competitors,
          inferred_metadata: body?.inferredBrand || {},
          user_confirmed: confirmed && businessDesc.length >= 25 && toneStyles.length > 0,
        },
        { onConflict: 'website_id' }
      ),
      supabase.from('audience_profiles').upsert(
        {
          website_id: websiteId,
          primary_audience: primaryAudience,
          customer_problems: customerProb ? [customerProb] : [],
          target_locations: Array.isArray(body?.targetLocations) ? body.targetLocations : [],
          customer_type: ['individuals', 'businesses', 'both'].includes(body?.customerType)
            ? body.customerType
            : 'both',
          knowledge_level: String(body?.knowledgeLevel || 'intermediate'),
          inferred_metadata: body?.inferredAudience || {},
          user_confirmed: confirmed && primaryAudience.length >= 10,
        },
        { onConflict: 'website_id' }
      ),
      supabase.from('ai_readiness_assessments').upsert(
        {
          website_id: websiteId,
          overall_score: assessment.overallScore,
          state: assessment.state,
          dimensions: assessment.dimensions,
          missing_items: assessment.missingItems,
        },
        { onConflict: 'website_id' }
      ),
    ]);

    return NextResponse.json({
      ok: true,
      authenticated: true,
      workspaceId: ctx.workspaceId,
      websiteId,
      verificationToken,
      assessment,
      gate: {
        basicOnboardingCompleted: true,
        readinessScore: assessment.overallScore,
      },
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : 'Failed to save onboarding profile',
      },
      { status: 500 }
    );
  }
}
