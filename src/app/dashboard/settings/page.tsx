import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { SettingsView } from "@/components/settings/SettingsView";

export const metadata: Metadata = {
  title: "Settings",
  description: "Edit timezone, quest deadlines, export data, or delete account.",
};

export default async function SettingsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?next=/dashboard/settings");
  }

  const [{ data: profile }, { data: prefs }] = await Promise.all([
    supabase
      .from("profiles")
      .select("display_name")
      .eq("id", user.id)
      .maybeSingle(),
    supabase
      .from("user_preferences")
      .select("timezone, quest_deadline_time, sound_enabled")
      .eq("user_id", user.id)
      .maybeSingle(),
  ]);

  return (
    <SettingsView
      email={user.email ?? ""}
      initialDisplayName={profile?.display_name ?? user.email?.split("@")[0] ?? "Player"}
      initialTimezone={prefs?.timezone ?? "Asia/Kolkata"}
      initialDeadlineHHMM={(prefs?.quest_deadline_time ?? "23:59").slice(0, 5)}
      initialSoundEnabled={Boolean(prefs?.sound_enabled)}
      serviceRoleConfigured={Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY)}
    />
  );
}
