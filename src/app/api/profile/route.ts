import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient, isSupabaseAdminConfigured } from "@/lib/supabase/admin";
import { getActiveWorkspace } from "@/lib/supabase/workspace";
import { checkRateLimit, getClientScopeKey } from "@/lib/security/rateLimit";
import { validatePhoneInput } from "@/lib/i18n/locations";
import type { CountryCode } from "libphonenumber-js";

export async function GET() {
  try {
    const ctx = await getActiveWorkspace();
    if (!ctx) {
      return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
    }

    const supabase = await createSupabaseServerClient();
    const [{ data: profile }, { data: preferences }, { data: securityEvents }, { data: usageRows }] =
      await Promise.all([
        supabase.from("profiles").select("*").eq("id", ctx.userId).maybeSingle(),
        supabase.from("user_preferences").select("*").eq("user_id", ctx.userId).maybeSingle(),
        supabase
          .from("security_events")
          .select("id, event_type, severity, details, created_at")
          .eq("user_id", ctx.userId)
          .order("created_at", { ascending: false })
          .limit(15),
        supabase
          .from("ai_usage")
          .select("input_tokens, output_tokens, provider, created_at")
          .eq("workspace_id", ctx.workspaceId)
          .order("created_at", { ascending: false })
          .limit(50),
      ]);

    const totalTokens = (usageRows || []).reduce(
      (sum, r) => sum + Number(r.input_tokens || 0) + Number(r.output_tokens || 0),
      0
    );

    return NextResponse.json({
      ok: true,
      profile,
      preferences,
      securityEvents: securityEvents || [],
      usage: {
        requestsCount: usageRows?.length || 0,
        totalTokens,
      },
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Failed to load profile" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  try {
    const ctx = await getActiveWorkspace();
    if (!ctx) {
      return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
    }

    const rl = await checkRateLimit({
      scopeKey: getClientScopeKey(req, ctx.userId),
      endpoint: "/api/profile",
      limit: 30,
      windowSeconds: 60,
    });
    if (!rl.allowed) {
      return NextResponse.json({ ok: false, error: "Too many profile updates." }, { status: 429 });
    }

    const body = await req.json();
    const supabase = await createSupabaseServerClient();

    const profileUpdate: Record<string, string> = {};
    if (typeof body.full_name === "string") profileUpdate.full_name = body.full_name.trim().slice(0, 100);
    if (typeof body.display_name === "string") profileUpdate.display_name = body.display_name.trim().slice(0, 60);
    if (typeof body.job_title === "string") profileUpdate.job_title = body.job_title.trim().slice(0, 80);
    if (typeof body.company === "string") profileUpdate.company = body.company.trim().slice(0, 80);
    if (typeof body.country === "string") profileUpdate.country = body.country.trim().slice(0, 60);
    if (typeof body.timezone === "string") profileUpdate.timezone = body.timezone.trim().slice(0, 60);
    if (typeof body.preferred_language === "string") profileUpdate.preferred_language = body.preferred_language.trim().slice(0, 16);
    if (typeof body.avatar_url === "string") profileUpdate.avatar_url = body.avatar_url.trim().slice(0, 300);
    if (typeof body.bio === "string") profileUpdate.bio = body.bio.trim().slice(0, 400);
    if (typeof body.website_url === "string") profileUpdate.website_url = body.website_url.trim().slice(0, 200);
    if (typeof body.linkedin_url === "string") profileUpdate.linkedin_url = body.linkedin_url.trim().slice(0, 200);

    if (typeof body.phone_country === "string") {
      profileUpdate.phone_country = body.phone_country.trim().toUpperCase().slice(0, 4) || "IN";
    }
    if (typeof body.phone === "string") {
      const phoneCountry = (profileUpdate.phone_country || "US") as CountryCode;
      const phoneCheck = validatePhoneInput(body.phone, phoneCountry);
      if (!phoneCheck.valid) {
        return NextResponse.json({ ok: false, error: phoneCheck.error }, { status: 400 });
      }
      profileUpdate.phone = phoneCheck.e164;
    }

    if (Object.keys(profileUpdate).length > 0) {
      const { error: profErr } = await supabase
        .from("profiles")
        .update(profileUpdate)
        .eq("id", ctx.userId);
      if (profErr) throw profErr;
    }

    const prefUpdate: Record<string, unknown> = {};
    if (["light", "dark", "system"].includes(body.theme)) prefUpdate.theme = body.theme;
    if (["anthropic", "openai", "gemini"].includes(body.default_ai_provider)) prefUpdate.default_ai_provider = body.default_ai_provider;
    if (typeof body.email_notifications === "boolean") prefUpdate.email_notifications = body.email_notifications;
    if (typeof body.sidebar_collapsed === "boolean") prefUpdate.sidebar_collapsed = body.sidebar_collapsed;

    if (Object.keys(prefUpdate).length > 0) {
      const { error: prefErr } = await supabase
        .from("user_preferences")
        .upsert({ user_id: ctx.userId, ...prefUpdate }, { onConflict: "user_id" });
      if (prefErr) throw prefErr;
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Failed to update profile" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  try {
    const ctx = await getActiveWorkspace();
    if (!ctx) {
      return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json().catch(() => ({}));
    if (body?.confirm !== "DELETE") {
      return NextResponse.json(
        { ok: false, error: "Send { confirm: 'DELETE' } to permanently delete your account." },
        { status: 400 }
      );
    }

    if (!isSupabaseAdminConfigured()) {
      return NextResponse.json({ ok: false, error: "Server admin credentials not configured." }, { status: 500 });
    }

    const admin = createSupabaseAdminClient();
    await admin.from("security_events").insert({
      user_id: ctx.userId,
      workspace_id: ctx.workspaceId,
      event_type: "account.deleted",
      severity: "high",
      details: { email: ctx.email },
    });

    const { error } = await admin.auth.admin.deleteUser(ctx.userId);
    if (error) throw error;

    return NextResponse.json({ ok: true, deleted: true });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Account deletion failed" },
      { status: 500 }
    );
  }
}
