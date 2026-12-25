import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getPublicEnvStatus } from "@/lib/env";
import { AuthPendingPanel } from "@/components/AuthPendingPanel";
import { AuthFormShell } from "@/components/auth/AuthFormShell";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata: Metadata = {
  title: "Login",
  description: "Sign in to ARE YOU STRONG? (AYS).",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const env = getPublicEnvStatus();
  if (!env.supabaseConfigured) {
    return (
      <AuthPendingPanel
        title="Player Login"
        subtitle="Connect Supabase credentials in .env.local to enable login."
        actionLabel="Sign In"
        alternateHref="/register"
        alternateLabel="Need an account? Register"
      />
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    redirect("/dashboard");
  }

  const params = await searchParams;

  return (
    <AuthFormShell
      badge="Player Access"
      title="Welcome Back"
      subtitle="Sign in to access your character path, quests, and verified progression."
      alternateHref="/register"
      alternateLabel="Create account"
    >
      <LoginForm nextPath={params.next} initialError={params.error} />
    </AuthFormShell>
  );
}
