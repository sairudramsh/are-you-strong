import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { AuthFormShell } from "@/components/auth/AuthFormShell";
import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";

export const metadata: Metadata = {
  title: "Reset Password",
  description: "Set a new password for your ARE YOU STRONG? (AYS) account.",
};

export default async function ResetPasswordPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?error=Please+open+your+password+reset+link+first.");
  }

  return (
    <AuthFormShell
      badge="Security"
      title="Set New Password"
      subtitle="Choose a strong password of at least 8 characters."
      alternateHref="/dashboard"
      alternateLabel="Go to Dashboard"
    >
      <ResetPasswordForm />
    </AuthFormShell>
  );
}
