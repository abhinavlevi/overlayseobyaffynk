import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getActiveWorkspace } from "@/lib/supabase/workspace";
import { getWorkspaceAccessGate } from "@/lib/security/studioGate";
import { buildDiscoverabilityChecklist } from "@/lib/seo/discoverabilityChecklist";

export async function GET() {
  try {
    const ctx = await getActiveWorkspace();
    if (!ctx) {
      return NextResponse.json({ authenticated: false, error: "Unauthorized" }, { status: 401 });
    }

    const supabase = await createSupabaseServerClient();

    const [{ data: profile }, { data: website }, gate] = await Promise.all([
      supabase.from("profiles").select("full_name, email").eq("id", ctx.userId).maybeSingle(),
      supabase
        .from("websites")
        .select("*")
        .eq("workspace_id", ctx.workspaceId)
        .order("updated_at", { ascending: false })
        .limit(1)
        .maybeSingle(),
      getWorkspaceAccessGate(),
    ]);

    const firstName = (profile?.full_name || ctx.email.split("@")[0] || "").split(/\s+/)[0] || "";

    if (!website) {
      return NextResponse.json({
        authenticated: true,
        userFirstName: firstName,
        workspaceName: ctx.workspaceName,
        website: null,
        gate,
        nextSteps: [
          {
            id: "connect",
            title: "Connect your website",
            reason: "Add your domain and business context so OverlaySEO can build your SEO & AI visibility profile.",
            href: "/onboarding",
            cta: "Start Onboarding",
          },
        ],
      });
    }

    const [{ data: brand }, { data: audience }, { data: readiness }, { data: latestAudit }, { data: pages }] =
      await Promise.all([
        supabase.from("brand_profiles").select("*").eq("website_id", website.id).maybeSingle(),
        supabase.from("audience_profiles").select("*").eq("website_id", website.id).maybeSingle(),
        supabase.from("ai_readiness_assessments").select("*").eq("website_id", website.id).maybeSingle(),
        supabase.from("audit_runs").select("*").eq("website_id", website.id).order("started_at", { ascending: false }).limit(1).maybeSingle(),
        supabase.from("website_pages").select("url, title, meta_description, word_count, h1_count, schema_types, canonical_url").eq("website_id", website.id).limit(20),
      ]);

    // Build dynamic next steps from actual database findings
    const nextSteps: Array<{ id: string; title: string; reason: string; href: string; cta: string }> = [];
    const readinessScore = readiness?.overall_score ?? 0;

    if (readinessScore < 90) {
      nextSteps.push({
        id: "readiness",
        title: `Raise AI Readiness from ${readinessScore}% to 90%+`,
        reason: readiness?.missing_items?.[0] || "Complete remaining business, audience, or crawl details to unlock full optimization.",
        href: "/onboarding",
        cta: "Complete Profile",
      });
    }

    const missingMetaPages = (pages || []).filter((p) => !p.meta_description || p.meta_description.length < 30);
    if (missingMetaPages.length > 0) {
      nextSteps.push({
        id: "meta",
        title: `Fix ${missingMetaPages.length} page${missingMetaPages.length > 1 ? "s" : ""} with missing meta descriptions`,
        reason: "Clear meta descriptions help search engines and AI answer engines summarize your pages accurately.",
        href: `/dashboard/tool?url=${encodeURIComponent(website.root_url)}`,
        cta: "Open in Studio",
      });
    }

    if (!audience?.primary_audience) {
      nextSteps.push({
        id: "audience",
        title: "Define your target audience",
        reason: "Knowing who you serve helps OverlaySEO tailor tone and search intent recommendations.",
        href: "/onboarding",
        cta: "Add Audience",
      });
    }

    if (!brand?.tone_styles?.length && !brand?.tone_style) {
      nextSteps.push({
        id: "voice",
        title: "Review your brand voice",
        reason: "Set your preferred writing style so AI suggestions match your brand.",
        href: "/onboarding",
        cta: "Set Brand Voice",
      });
    }

    nextSteps.push({
      id: "studio",
      title: "Inspect live pages in Visual Studio",
      reason: "Click any heading, paragraph, or CTA on your live site to preview Traditional SEO, AEO, and GEO improvements.",
      href: `/dashboard/tool?url=${encodeURIComponent(website.root_url)}`,
      cta: "Launch Studio",
    });

    const discoverabilityChecklist = buildDiscoverabilityChecklist({
      website,
      latestAudit,
      pages: pages || [],
      brand,
      audience,
    });

    return NextResponse.json({
      authenticated: true,
      userFirstName: firstName,
      workspaceName: ctx.workspaceName,
      website,
      brand,
      audience,
      readiness,
      latestAudit,
      discoverabilityChecklist,
      pagesCount: pages?.length || latestAudit?.pages_discovered || 0,
      pages: pages || [],
      nextSteps: nextSteps.slice(0, 5),
      gate,
    });
  } catch (err) {
    return NextResponse.json(
      { authenticated: false, error: err instanceof Error ? err.message : "Failed to load dashboard" },
      { status: 500 }
    );
  }
}
