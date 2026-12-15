import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getActiveWorkspace } from "@/lib/supabase/workspace";
import { checkRateLimit, getClientScopeKey } from "@/lib/security/rateLimit";
import { apiErrorResponse } from "@/lib/errors/apiResponse";
import { assertWorkspacePermission } from "@/lib/saas/rbac";

const ALLOWED_BUCKETS = new Set([
  "user-avatars",
  "brand-assets",
  "website-assets",
  "uploaded-documents",
  "audit-exports",
  "report-exports",
  "temporary-processing",
]);

const ALLOWED_MIMES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/svg+xml",
  "application/pdf",
  "text/plain",
  "text/markdown",
  "text/csv",
  "application/json",
]);

function sanitizeFilename(name: string): string {
  return name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 80) || "file";
}

export async function GET(req: Request) {
  try {
    const ctx = await getActiveWorkspace();
    if (!ctx) {
      return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
    }
    const perm = assertWorkspacePermission(ctx.role, "storage:write");
    if (!perm.allowed) {
      return NextResponse.json({ ok: false, error: perm.reason }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const bucket = searchParams.get("bucket") || "brand-assets";
    if (!ALLOWED_BUCKETS.has(bucket)) {
      return NextResponse.json({ ok: false, error: "Invalid bucket" }, { status: 400 });
    }

    const folder = bucket === "user-avatars" ? ctx.userId : ctx.workspaceId;
    const supabase = await createSupabaseServerClient();

    const { data: files, error } = await supabase.storage.from(bucket).list(folder, {
      limit: 50,
      sortBy: { column: "created_at", order: "desc" },
    });

    if (error) throw error;

    const items = await Promise.all(
      (files || [])
        .filter((f) => f.name && !f.name.startsWith("."))
        .map(async (f) => {
          const path = `${folder}/${f.name}`;
          const { data: signed } = await supabase.storage.from(bucket).createSignedUrl(path, 3600);
          return {
            name: f.name,
            path,
            size: f.metadata?.size ?? 0,
            signedUrl: signed?.signedUrl || null,
            createdAt: f.created_at,
          };
        })
    );

    return NextResponse.json({ ok: true, bucket, files: items });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Failed to list files" },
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
    const perm = assertWorkspacePermission(ctx.role, "storage:write");
    if (!perm.allowed) {
      return NextResponse.json({ ok: false, error: perm.reason }, { status: 403 });
    }

    const rl = await checkRateLimit({
      scopeKey: getClientScopeKey(req, ctx.userId),
      endpoint: "/api/storage",
      limit: 30,
      windowSeconds: 60,
    });
    if (!rl.allowed) {
      return NextResponse.json({ ok: false, error: "Upload rate limit exceeded." }, { status: 429 });
    }

    const formData = await req.formData();
    const file = formData.get("file");
    const bucket = String(formData.get("bucket") || "brand-assets");

    if (!ALLOWED_BUCKETS.has(bucket)) {
      return NextResponse.json({ ok: false, error: "Unsupported storage bucket." }, { status: 400 });
    }
    if (!(file instanceof File)) {
      return NextResponse.json({ ok: false, error: "File is required." }, { status: 400 });
    }

    const maxSize = bucket === "user-avatars" ? 5 * 1024 * 1024 : 10 * 1024 * 1024;
    if (file.size > maxSize) {
      return NextResponse.json({ ok: false, error: "File exceeds maximum allowed size." }, { status: 400 });
    }
    if (file.type && !ALLOWED_MIMES.has(file.type)) {
      return NextResponse.json({ ok: false, error: `Unsupported file type: ${file.type}` }, { status: 400 });
    }

    const folder = bucket === "user-avatars" ? ctx.userId : ctx.workspaceId;
    const safeName = `${Date.now()}-${sanitizeFilename(file.name)}`;
    const path = `${folder}/${safeName}`;

    const supabase = await createSupabaseServerClient();
    const buffer = Buffer.from(await file.arrayBuffer());

    const { error: uploadErr } = await supabase.storage
      .from(bucket)
      .upload(path, buffer, {
        contentType: file.type || "application/octet-stream",
        upsert: false,
      });

    if (uploadErr) throw uploadErr;

    const { data: signed, error: signErr } = await supabase.storage
      .from(bucket)
      .createSignedUrl(path, 3600);

    if (signErr) throw signErr;

    return NextResponse.json({
      ok: true,
      bucket,
      path,
      signedUrl: signed?.signedUrl || null,
    });
  } catch (err) {
    return apiErrorResponse(err, {
      route: "/api/storage",
      operation: "storage_operation",
    });
  }
}

export async function DELETE(req: Request) {
  try {
    const ctx = await getActiveWorkspace();
    if (!ctx) {
      return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
    }
    const perm = assertWorkspacePermission(ctx.role, "storage:write");
    if (!perm.allowed) {
      return NextResponse.json({ ok: false, error: perm.reason }, { status: 403 });
    }

    const body = await req.json();
    const bucket = String(body?.bucket || "");
    const path = String(body?.path || "");

    if (!ALLOWED_BUCKETS.has(bucket) || !path) {
      return NextResponse.json({ ok: false, error: "Valid bucket and path required." }, { status: 400 });
    }

    const expectedPrefix = `${bucket === "user-avatars" ? ctx.userId : ctx.workspaceId}/`;
    if (!path.startsWith(expectedPrefix)) {
      return NextResponse.json({ ok: false, error: "Forbidden path." }, { status: 403 });
    }

    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.storage.from(bucket).remove([path]);
    if (error) throw error;

    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Failed to delete file" },
      { status: 500 }
    );
  }
}
