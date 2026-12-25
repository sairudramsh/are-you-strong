import type { Metadata } from "next";
import { AuthPendingPanel } from "@/components/AuthPendingPanel";

export const metadata: Metadata = {
  title: "Forgot Password",
  description: "Password reset flow (activates in Phase 2 with Supabase Auth and SMTP).",
};

export default function ForgotPasswordPage() {
  return (
    <AuthPendingPanel
      title="Password Recovery"
      subtitle="Email password reset links activate in Phase 2 with Supabase Auth and custom SMTP configuration."
      actionLabel="Send Reset Link"
      alternateHref="/login"
      alternateLabel="Return to Login"
    />
  );
}
