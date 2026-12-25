import type { Metadata } from "next";
import { getPublicEnvStatus } from "@/lib/env";
import { AuthPendingPanel } from "@/components/AuthPendingPanel";
import { AuthFormShell } from "@/components/auth/AuthFormShell";
import { ForgotPasswordForm } from "@/components/auth/ForgotPasswordForm";

export const metadata: Metadata = {
  title: "Forgot Password",
  description: "Request a password reset link for your AYS account.",
};

export default function ForgotPasswordPage() {
  const env = getPublicEnvStatus();
  if (!env.supabaseConfigured) {
    return (
      <AuthPendingPanel
        title="Password Recovery"
        subtitle="Connect Supabase credentials in .env.local to enable password reset."
        actionLabel="Send Reset Link"
        alternateHref="/login"
        alternateLabel="Return to Login"
      />
    );
  }

  return (
    <AuthFormShell
      badge="Recovery"
      title="Forgot Password"
      subtitle="Enter your registered email and we will send a secure password reset link."
      alternateHref="/login"
      alternateLabel="Back to Login"
    >
      <ForgotPasswordForm />
    </AuthFormShell>
  );
}
