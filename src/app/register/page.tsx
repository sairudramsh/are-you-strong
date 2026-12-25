import type { Metadata } from "next";
import { AuthPendingPanel } from "@/components/AuthPendingPanel";

export const metadata: Metadata = {
  title: "Register",
  description: "Create your ARE YOU STRONG? account (activates in Phase 2 with Supabase Auth).",
};

export default function RegisterPage() {
  return (
    <AuthPendingPanel
      title="Begin Your Registration"
      subtitle="Account creation with email verification and saved onboarding activates in Phase 2 once Supabase credentials and database migrations are in place."
      actionLabel="Create Account"
      alternateHref="/login"
      alternateLabel="Already registered? Login"
    />
  );
}
