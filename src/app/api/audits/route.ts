import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getActiveWorkspace } from "@/lib/supabase/workspace";
import { checkEntitlement } from "@/lib/saas/entitlements";
import { getWorkspaceAccessGate } from "@/lib/security/studioGate";
import { parseWorkspaceDomain, isUrlAllowedForWorkspaceDomain } from "@/lib/security/domainGuard";
import { assertWorkspacePermission } from "@/lib/saas/rbac";

export async function GET() {
  try {
    const ctx = await getActiveWorkspace();
    if (!ctx) {
      return NextResponse.json({ authenticated: false, audits: [], error: "Unauthorized" }, { status: 401 });
    }

    const supabase = await createSupabaseServerClient();
    const { data: audits, error } = await supabase
      .from("audit_runs")
      .select("id, website_id, mode, status, pages_discovered, pages_analyzed, scores, started_at, completed_at, websites!inner(workspace_id, domain, root_url)")
      .eq("websites.workspace_id", ctx.workspaceId)
      .order("started_at", { ascending: false })
      .limit(20);

    if (error) throw error;

    return NextResponse.json({
      authenticated: true,
      workspaceId: ctx.workspaceId,
      audits: audits || [],
    });
  } catch (err) {
    return NextResponse.json(
      { authenticated: false, audits: [], error: err instanceof Error ? err.message : "Failed to load audits" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const ctx = await getActiveWorkspace();
    if (!ctx) {
      return NextResponse.json({ ok: false, authenticated: false }, { status: 401 });
    }
    const perm = assertWorkspacePermission(ctx.role, "audit:run");
    if (!perm.allowed) {
      return NextResponse.json({ ok: false, error: perm.reason }, { status: 403 });
    }

    const body = await req.json();
    const targetUrl = String(body?.url || "").trim();
    if (!targetUrl) {
      return NextResponse.json({ ok: false, error: "URL is required" }, { status: 400 });
    }

    let parsedDomain;
    try {
      parsedDomain = parseWorkspaceDomain(targetUrl);
    } catch (err) {
      return NextResponse.json(
        { ok: false, error: err instanceof Error ? err.message : "Enter a valid website URL" },
        { status: 400 }
      );
    }

    const gate = await getWorkspaceAccessGate();
    if (gate.primaryRootDomain) {
      const domainMatch = isUrlAllowedForWorkspaceDomain(targetUrl, gate.primaryRootDomain);
      if (!domainMatch.allowed) {
        return NextResponse.json(
          { ok: false, code: "DOMAIN_LOCKED_TO_WORKSPACE", error: domainMatch.reason },
          { status: 403 }
        );
      }
    }

    const normalizedUrl = parsedDomain.normalizedUrl;
    const domain = parsedDomain.rootDomain;

    const supabase = await createSupabaseServerClient();

    let { data: website } = await supabase
      .from("websites")
      .select("id")
      .eq("workspace_id", ctx.workspaceId)
      .or(`root_domain.eq.${domain},domain.eq.${domain}`)
      .limit(1)
      .maybeSingle();

    if (!website) {
      const planCheck = await checkEntitlement(ctx.workspaceId, "websites");
      if (!planCheck.allowed) {
        return NextResponse.json(
          { ok: false, code: "PLAN_LIMIT_REACHED", error: planCheck.reason, entitlement: planCheck },
          { status: 403 }
        );
      }
      const { data: created, error: createErr } = await supabase
        .from("websites")
        .insert({
          workspace_id: ctx.workspaceId,
          domain,
          root_domain: domain,
          root_url: normalizedUrl,
          name: domain,
        })
        .select("id")
        .single();
      if (createErr) throw createErr;
      website = created;
    }

    const scores = body?.scores || {};
    const trad = Number(scores.trad || 0);
    const aeo = Number(scores.aeo || 0);
    const geo = Number(scores.geo || 0);
    const overall = Math.round((trad + aeo + geo) / 3);

    const { data: run, error: runErr } = await supabase
      .from("audit_runs")
      .insert({
        website_id: website.id,
        mode: body?.mode === "full" ? "full" : "quick",
        status: "completed",
        pages_discovered: Number(body?.pagesDiscovered || 1),
        pages_analyzed: Number(body?.pagesAnalyzed || 1),
        scores: { overall, trad, aeo, geo },
        completed_at: new Date().toISOString(),
      })
      .select("id")
      .single();

    if (runErr) throw runErr;

    if (body?.stats) {
      await supabase.from("website_pages").upsert(
        {
          website_id: website.id,
          url: normalizedUrl,
          canonical_url: String(body.stats.canonicalUrl || ""),
          status_code: 200,
          title: String(body.stats.title || ""),
          meta_description: String(body.stats.metaDescription || ""),
          h1_count: Number(body.stats.h1Count || 0),
          h2_count: Number(body.stats.h2Count || 0),
          word_count: Number(body.stats.textWordCount || 0),
          schema_types: Array.isArray(body.stats.schemaTypes) ? body.stats.schemaTypes : [],
          last_crawled_at: new Date().toISOString(),
        },
        { onConflict: "website_id,url" }
      );
    }

    return NextResponse.json({
      ok: true,
      authenticated: true,
      auditRunId: run.id,
      websiteId: website.id,
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Failed to save audit run" },
      { status: 500 }
    );
  }
}
