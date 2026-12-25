"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Download,
  Settings,
  Trash2,
} from "lucide-react";
import { updateSettingsAction } from "@/app/dashboard/settings/actions";
import { HoloPanel } from "../HoloPanel";

interface SettingsViewProps {
  email: string;
  initialDisplayName: string;
  initialTimezone: string;
  initialDeadlineHHMM: string;
  initialSoundEnabled: boolean;
  serviceRoleConfigured: boolean;
}

const COMMON_TIMEZONES = [
  "Asia/Kolkata",
  "UTC",
  "America/New_York",
  "America/Los_Angeles",
  "Europe/London",
  "Asia/Singapore",
  "Australia/Sydney",
] as const;

export function SettingsView({
  email,
  initialDisplayName,
  initialTimezone,
  initialDeadlineHHMM,
  initialSoundEnabled,
  serviceRoleConfigured,
}: SettingsViewProps) {
  const router = useRouter();
  const [displayName, setDisplayName] = useState(initialDisplayName);
  const [timezone, setTimezone] = useState(initialTimezone);
  const [deadline, setDeadline] = useState(initialDeadlineHHMM);
  const [soundEnabled, setSoundEnabled] = useState(initialSoundEnabled);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [confirmText, setConfirmText] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  async function handleSave(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    setMessage(null);
    try {
      const res = await updateSettingsAction({
        display_name: displayName,
        timezone,
        quest_deadline_time: deadline,
        sound_enabled: soundEnabled,
      });
      if (!res.ok) {
        setError(res.error ?? "Failed to update settings.");
        return;
      }
      setMessage(
        "Settings saved. Timezone or deadline updates apply cleanly from tomorrow's quest.",
      );
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteAccount() {
    setDeleting(true);
    setDeleteError(null);
    try {
      const res = await fetch("/api/account", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirmation: confirmText }),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setDeleteError(json.error ?? "Could not delete account.");
        return;
      }
      router.push("/");
      router.refresh();
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-7 px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
      <div className="border-b border-white/10 pb-6">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 font-hud text-xs font-bold uppercase tracking-[0.18em] text-slate-400 hover:text-sky-300"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to Dashboard
        </Link>
        <p className="mt-3 flex items-center gap-1.5 font-hud text-xs font-bold uppercase tracking-[0.26em] text-sky-300">
          <Settings className="h-3.5 w-3.5" aria-hidden="true" />
          Preferences &amp; Data Control
        </p>
        <h1 className="holo-glow-text mt-1 font-display text-2xl font-extrabold uppercase text-white sm:text-3xl">
          Settings
        </h1>
      </div>

      <HoloPanel className="p-6">
        <form onSubmit={handleSave} className="space-y-4">
          {error && <p className="text-xs text-rose-300">{error}</p>}
          {message && (
            <p className="flex items-center gap-1.5 text-xs text-emerald-300">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              {message}
            </p>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-xs">
              <span className="font-hud uppercase text-slate-300">Email</span>
              <input
                type="email"
                value={email}
                disabled
                className="mt-1 w-full rounded-sm border border-white/10 bg-[#050812] px-3 py-2 text-slate-500"
              />
            </label>
            <label className="text-xs">
              <span className="font-hud uppercase text-slate-300">
                Display Name
              </span>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="mt-1 w-full rounded-sm border border-sky-400/25 bg-[#040814] px-3 py-2 text-white"
              />
            </label>
            <label className="text-xs">
              <span className="font-hud uppercase text-slate-300">
                IANA Timezone
              </span>
              <select
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
                className="mt-1 w-full rounded-sm border border-sky-400/25 bg-[#040814] px-3 py-2 text-white"
              >
                {COMMON_TIMEZONES.map((tz) => (
                  <option key={tz} value={tz}>
                    {tz}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-xs">
              <span className="font-hud uppercase text-slate-300">
                Daily Quest Deadline
              </span>
              <input
                type="time"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="mt-1 w-full rounded-sm border border-sky-400/25 bg-[#040814] px-3 py-2 text-white"
              />
            </label>
          </div>

          <label className="flex items-center gap-2.5 text-xs text-slate-200">
            <input
              type="checkbox"
              checked={soundEnabled}
              onChange={(e) => setSoundEnabled(e.target.checked)}
              className="accent-purple-500"
            />
            Enable subtle UI sound effects (never autoplays)
          </label>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="rounded-full border border-purple-400/75 bg-purple-600/35 px-6 py-2.5 font-hud text-xs font-bold uppercase tracking-[0.2em] text-white hover:bg-purple-600/50 disabled:opacity-60"
            >
              {saving ? "Saving..." : "Save Settings"}
            </button>
            <Link
              href="/characters"
              className="rounded-full border border-white/25 px-5 py-2.5 font-hud text-xs font-bold uppercase tracking-[0.18em] text-slate-200 hover:border-white/50"
            >
              Change Character
            </Link>
            <Link
              href="/onboarding?edit=1"
              className="rounded-full border border-sky-400/40 px-5 py-2.5 font-hud text-xs font-bold uppercase tracking-[0.18em] text-sky-200 hover:border-sky-300"
            >
              Edit Fitness Assessment
            </Link>
          </div>
        </form>
      </HoloPanel>

      {/* Export Data */}
      <HoloPanel className="p-6">
        <h2 className="flex items-center gap-2 font-display text-sm font-bold uppercase text-white">
          <Download className="h-4 w-4 text-sky-300" aria-hidden="true" />
          Export Your Data
        </h2>
        <p className="mt-1 text-xs text-slate-400">
          Download a full copy of your profile, assessments, workouts, quests,
          meals, progress records, XP ledger, and achievements.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <a
            href="/api/export?format=json"
            className="rounded-full border border-purple-400/50 bg-purple-500/10 px-5 py-2 font-hud text-xs font-bold uppercase tracking-[0.18em] text-purple-200 hover:bg-purple-500/20"
          >
            Download JSON
          </a>
          <a
            href="/api/export?format=csv"
            className="rounded-full border border-sky-400/50 bg-sky-500/10 px-5 py-2 font-hud text-xs font-bold uppercase tracking-[0.18em] text-sky-200 hover:bg-sky-500/20"
          >
            Download CSV
          </a>
        </div>
      </HoloPanel>

      {/* Account Deletion */}
      <HoloPanel className="border-rose-400/45 p-6">
        <h2 className="flex items-center gap-2 font-display text-sm font-bold uppercase text-rose-300">
          <Trash2 className="h-4 w-4" aria-hidden="true" />
          Delete Account Permanently
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-slate-300">
          Removes your database rows, private progress photos, and auth user
          permanently. This cannot be undone.
        </p>
        {!serviceRoleConfigured && (
          <div className="mt-3 flex items-start gap-2 border border-amber-400/40 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-100">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <p>
              Server-only <code>SUPABASE_SERVICE_ROLE_KEY</code> is not yet set
              in <code>.env.local</code>. Add it locally to enable full
              auth-user deletion.
            </p>
          </div>
        )}
        {deleteError && (
          <p className="mt-3 text-xs text-rose-300">{deleteError}</p>
        )}
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <input
            type="text"
            value={confirmText}
            onChange={(e) => setConfirmText(e.target.value)}
            placeholder='Type "DELETE" to confirm'
            className="rounded-sm border border-rose-400/35 bg-[#040814] px-3 py-2 text-xs text-white"
          />
          <button
            type="button"
            disabled={confirmText !== "DELETE" || deleting}
            onClick={() => void handleDeleteAccount()}
            className="rounded-full border border-rose-400/75 bg-rose-600/30 px-5 py-2 font-hud text-xs font-bold uppercase tracking-[0.18em] text-rose-100 hover:bg-rose-600/50 disabled:cursor-not-allowed disabled:opacity-45"
          >
            {deleting ? "Deleting..." : "Confirm Account Deletion"}
          </button>
        </div>
      </HoloPanel>
    </div>
  );
}
