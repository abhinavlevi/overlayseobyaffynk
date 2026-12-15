import { NextResponse } from "next/server";
import { createHash, randomBytes } from "node:crypto";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getActiveWorkspace } from "@/lib/supabase/workspace";

export async function GET() {
  try {
    const ctx = await getActiveWorkspace();
    if (!ctx) {
      return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
    }

    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("mcp_access_tokens")
      .select("id, name, scopes, last_used_at, revoked_at, created_at")
      .eq("workspace_id", ctx.workspaceId)
      .is("revoked_at", null)
      .order("created_at", { ascending: false });

    if (error) throw error;
    return NextResponse.json({ ok: true, tokens: data || [] });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Failed to load MCP tokens" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const ctx = await getActiveWorkspace();
    if (!ctx) {
      return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
    }
    if (!["owner", "admin"].includes(ctx.role)) {
      return NextResponse.json({ ok: false, error: "Forbidden: owner or admin role required." }, { status: 403 });
    }

    const body = await req.json().catch(() => ({}));
    const name = String(body?.name || "MCP Client Token").trim().slice(0, 60);

    const plaintext = `ovseo_mcp_${randomBytes(24).toString("hex")}`;
    const tokenHash = createHash("sha256").update(plaintext).digest("hex");

    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("mcp_access_tokens")
      .insert({
        workspace_id: ctx.workspaceId,
        user_id: ctx.userId,
        name,
        token_hash: tokenHash,
        scopes: ["read:audits", "run:analyze"],
      })
      .select("id, name, scopes, created_at")
      .single();

    if (error) throw error;

    return NextResponse.json({
      ok: true,
      token: plaintext, // Shown once only
      record: data,
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Failed to create MCP token" },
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
    if (!["owner", "admin"].includes(ctx.role)) {
      return NextResponse.json({ ok: false, error: "Forbidden: owner or admin role required." }, { status: 403 });
    }

    const body = await req.json().catch(() => ({}));
    const id = String(body?.id || "").trim();
    if (!id) {
      return NextResponse.json({ ok: false, error: "Token id is required." }, { status: 400 });
    }

    const supabase = await createSupabaseServerClient();
    const { error } = await supabase
      .from("mcp_access_tokens")
      .update({ revoked_at: new Date().toISOString() })
      .eq("id", id)
      .eq("workspace_id", ctx.workspaceId);

    if (error) throw error;
    return NextResponse.json({ ok: true, revoked: true });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Failed to revoke MCP token" },
      { status: 500 }
    );
  }
}
