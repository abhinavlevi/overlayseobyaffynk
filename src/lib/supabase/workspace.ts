import { cookies } from "next/headers";
import { createSupabaseServerClient, isSupabaseServerConfigured } from "@/lib/supabase/server";
import type { CustomPermissions } from "@/lib/saas/rbac";

export const ACTIVE_WORKSPACE_COOKIE = "overlayseo_active_workspace";

export interface ActiveWorkspaceContext {
  userId: string;
  email: string;
  workspaceId: string;
  workspaceName: string;
  role: string;
  membershipStatus: string;
  customPermissions: CustomPermissions;
}

export async function getActiveWorkspace(): Promise<ActiveWorkspaceContext | null> {
  if (!isSupabaseServerConfigured()) return null;
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) return null;

  let preferredWorkspaceId: string | null = null;
  try {
    const cookieStore = await cookies();
    preferredWorkspaceId = cookieStore.get(ACTIVE_WORKSPACE_COOKIE)?.value || null;
  } catch {}

  const { data: memberships, error: memErr } = await supabase
    .from("workspace_members")
    .select("workspace_id, role, status, custom_permissions, workspaces(id, name)")
    .eq("user_id", user.id)
    .order("created_at", { ascending: true });

  // Graceful fallback if 0009 migration columns aren't deployed yet
  let rows = memberships as Array<Record<string, unknown>> | null;
  if (memErr && !rows) {
    const fallback = await supabase
      .from("workspace_members")
      .select("workspace_id, role, workspaces(id, name)")
      .eq("user_id", user.id)
      .order("created_at", { ascending: true });
    rows = fallback.data as Array<Record<string, unknown>> | null;
  }

  if (!rows || rows.length === 0) return null;

  const matched = preferredWorkspaceId
    ? rows.find((m) => m.workspace_id === preferredWorkspaceId)
    : undefined;

  const selected = (matched || rows[0]) as {
    workspace_id: string;
    role: string;
    status?: string;
    custom_permissions?: CustomPermissions;
    workspaces: { id: string; name: string } | { id: string; name: string }[] | null;
  };

  const wsObj = Array.isArray(selected.workspaces) ? selected.workspaces[0] : selected.workspaces;

  return {
    userId: user.id,
    email: user.email || "",
    workspaceId: selected.workspace_id,
    workspaceName: wsObj?.name || "Personal Workspace",
    role: selected.role,
    membershipStatus: selected.status || "active",
    customPermissions: selected.custom_permissions || {},
  };
}
