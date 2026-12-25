import type { Metadata } from "next";
import { AuthPendingPanel } from "@/components/AuthPendingPanel";

export const metadata: Metadata = {
  title: "Login",
  description: "Sign in to ARE YOU STRONG? (activates in Phase 2 with Supabase Auth).",
};

export default function LoginPage() {
  return (
    <AuthPendingPanel
      title="Player Login"
      subtitle="Email/password sign-in, persistent sessions, and server-protected routes activate in Phase 2 once Supabase is connected."
      actionLabel="Sign In"
      alternateHref="/register"
      alternateLabel="Need an account? Register"
    />
  );
}
