import { createClient } from "@/lib/supabase/server";

export type AdminAuthResult =
  | {
      ok: true;
      supabase: Awaited<ReturnType<typeof createClient>>;
      userId: string;
    }
  | {
      ok: false;
      error: string;
      status: 401 | 403;
    };

/**
 * Strictly verifies both authentication AND the server-side `admin` role in
 * `public.user_roles`. Used at the top of every admin Server Action and page.
 */
export async function requireAdmin(): Promise<AdminAuthResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false, error: "Authentication required.", status: 401 };
  }

  const { data: roleRow } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", user.id)
    .eq("role", "admin")
    .maybeSingle();

  if (!roleRow) {
    return {
      ok: false,
      error: "Admin role required. Ordinary users are blocked on the server.",
      status: 403,
    };
  }

  return { ok: true, supabase, userId: user.id };
}
