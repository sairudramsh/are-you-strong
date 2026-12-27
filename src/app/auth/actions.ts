"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getPublicEnvStatus } from "@/lib/env";
import { getCharacterBySlug } from "@/lib/characters";
import { canSwitchCharacterAtRank, normalizeLegacyArcRank } from "@/lib/evolution/engine";
import {
  forgotPasswordSchema,
  getSafeRedirectPath,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
} from "@/lib/validation/auth";

export interface AuthActionState {
  status: "idle" | "error" | "success";
  message?: string;
}

export async function signInAction(
  _prevState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.issues[0]?.message ?? "Invalid login input.",
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error || !data.user) {
    return {
      status: "error",
      message: error?.message ?? "Invalid email or password.",
    };
  }

  const usernameMeta =
    typeof data.user.user_metadata?.username === "string"
      ? data.user.user_metadata.username
      : null;
  await supabase.rpc("ensure_user_profile", { p_username: usernameMeta });

  revalidatePath("/", "layout");
  const nextPath = getSafeRedirectPath(formData.get("next")?.toString());
  redirect(nextPath);
}

export async function signUpAction(
  _prevState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = registerSchema.safeParse({
    username: formData.get("username"),
    email: formData.get("email"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
    isAdult: formData.get("isAdult") === "on",
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.issues[0]?.message ?? "Invalid registration details.",
    };
  }

  const supabase = await createClient();
  const { siteUrl } = getPublicEnvStatus();

  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      emailRedirectTo: `${siteUrl}/auth/callback?next=/characters`,
      data: {
        username: parsed.data.username,
        display_name: parsed.data.username,
      },
    },
  });

  if (error) {
    return { status: "error", message: error.message };
  }

  // If email confirmation is disabled in Supabase, session exists immediately.
  if (data.session && data.user) {
    await supabase.rpc("ensure_user_profile", {
      p_username: parsed.data.username,
    });
    revalidatePath("/", "layout");
    redirect("/characters");
  }

  return {
    status: "success",
    message:
      "Account created! Check your email inbox and click the verification link to activate your account.",
  };
}

export async function signOutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/");
}

export async function forgotPasswordAction(
  _prevState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = forgotPasswordSchema.safeParse({
    email: formData.get("email"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.issues[0]?.message ?? "Enter a valid email address.",
    };
  }

  const supabase = await createClient();
  const { siteUrl } = getPublicEnvStatus();

  const { error } = await supabase.auth.resetPasswordForEmail(
    parsed.data.email,
    {
      redirectTo: `${siteUrl}/auth/callback?next=/reset-password`,
    },
  );

  if (error) {
    return { status: "error", message: error.message };
  }

  return {
    status: "success",
    message:
      "If an account exists for that email, a password reset link has been sent.",
  };
}

export async function resetPasswordAction(
  _prevState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = resetPasswordSchema.safeParse({
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.issues[0]?.message ?? "Invalid password.",
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({
    password: parsed.data.password,
  });

  if (error) {
    return { status: "error", message: error.message };
  }

  revalidatePath("/", "layout");
  return {
    status: "success",
    message: "Password updated successfully. You can now continue to your dashboard.",
  };
}

export interface CharacterSaveResult {
  ok: boolean;
  persistenceMode: "supabase" | "local-preview";
  message?: string;
}

/**
 * Server action that persists the signed-in user's selected character in `user_characters`
 * while preserving previous selections in history.
 */
export async function saveCharacterChoiceAction(
  slug: string,
): Promise<CharacterSaveResult> {
  const character = getCharacterBySlug(slug);
  if (!character) {
    return {
      ok: false,
      persistenceMode: "local-preview",
      message: "Invalid character selection.",
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      ok: true,
      persistenceMode: "local-preview",
      message: "Saved locally. Sign in to save to your AYS account.",
    };
  }

  // Owner rule: once a character is chosen, switching is LOCKED until the user
  // reaches Training Rank B (B, A, or S Mastery) with their current active character.
  const { data: activeCharRow } = await supabase
    .from("user_characters")
    .select("characters(slug)")
    .eq("user_id", user.id)
    .eq("is_active", true)
    .maybeSingle();
  const joinedActive = Array.isArray(activeCharRow?.characters)
    ? activeCharRow.characters[0]
    : activeCharRow?.characters;
  const activeSlug = joinedActive?.slug ?? null;

  if (activeSlug && activeSlug !== slug) {
    const { data: arcRows } = await supabase
      .from("training_arcs")
      .select("hunter_rank, status, is_mastered")
      .eq("user_id", user.id)
      .eq("character_slug", activeSlug)
      .in("status", ["accepted", "completed"]);

    const rankOrder = ["E", "D", "C", "B", "A", "S"];
    let highestRank: "E" | "D" | "C" | "B" | "A" | "S" = "E";
    for (const row of arcRows ?? []) {
      const norm = normalizeLegacyArcRank(row.hunter_rank, Boolean(row.is_mastered));
      if (rankOrder.indexOf(norm.effectiveRank) > rankOrder.indexOf(highestRank)) {
        highestRank = norm.effectiveRank;
      }
    }
    if (!canSwitchCharacterAtRank(highestRank)) {
      return {
        ok: false,
        persistenceMode: "supabase",
        message: `Character switching is locked at Rank ${highestRank}. Reach Training Rank B with your current character to unlock switching.`,
      };
    }
  }

  const { error } = await supabase.rpc("select_character", { p_slug: slug });
  if (error) {
    return {
      ok: false,
      persistenceMode: "supabase",
      message: error.message,
    };
  }

  revalidatePath("/dashboard");
  revalidatePath("/characters");
  return { ok: true, persistenceMode: "supabase" };
}
