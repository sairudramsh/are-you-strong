import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getPublicEnvStatus } from "@/lib/env";
import { AuthPendingPanel } from "@/components/AuthPendingPanel";
import { AuthFormShell } from "@/components/auth/AuthFormShell";
import { RegisterForm } from "@/components/auth/RegisterForm";

export const metadata: Metadata = {
  title: "Register",
  description: "Create your ARE YOU STRONG? (AYS) account.",
};

export default async function RegisterPage() {
  const env = getPublicEnvStatus();
  if (!env.supabaseConfigured) {
    return (
      <AuthPendingPanel
        title="Begin Your Registration"
        subtitle="Connect Supabase credentials in .env.local to enable registration."
        actionLabel="Create Account"
        alternateHref="/login"
        alternateLabel="Already registered? Login"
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

  return (
    <AuthFormShell
      badge="New Player"
      title="Create Account"
      subtitle="Begin your arc with verified progression, row-level privacy, and safety-first training."
      alternateHref="/login"
      alternateLabel="Already registered?"
    >
      <RegisterForm />
    </AuthFormShell>
  );
}
