"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ArrowLeft, Camera, LineChart as LineChartIcon, Trash2 } from "lucide-react";
import {
  addProgressRecordAction,
  deleteProgressPhotoAction,
} from "@/app/dashboard/settings/actions";
import { createClient } from "@/lib/supabase/client";
import { HoloPanel } from "../HoloPanel";

export interface ProgressRecordView {
  id: string;
  recorded_on: string;
  weight_kg: number | null;
  height_cm: number | null;
  chest_cm: number | null;
  waist_cm: number | null;
  arms_cm: number | null;
  thighs_cm: number | null;
  photo_storage_path: string | null;
  signedPhotoUrl: string | null;
  notes: string | null;
}

interface ProgressViewProps {
  userId: string;
  todayDateStr: string;
  records: ProgressRecordView[];
  weeklyWorkoutCounts: { week: string; count: number }[];
  questCompletionStats: { status: string; count: number }[];
  totalWorkoutsLogged: number;
  completedQuestsCount: number;
  totalQuestsCount: number;
}

export function ProgressView({
  userId,
  todayDateStr,
  records,
  weeklyWorkoutCounts,
  questCompletionStats,
  totalWorkoutsLogged,
  completedQuestsCount,
  totalQuestsCount,
}: ProgressViewProps) {
  const router = useRouter();
  const [weight, setWeight] = useState("");
  const [chest, setChest] = useState("");
  const [waist, setWaist] = useState("");
  const [arms, setArms] = useState("");
  const [thighs, setThighs] = useState("");
  const [notes, setNotes] = useState("");
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const weightSeries = records
    .filter((r) => r.weight_kg !== null)
    .slice()
    .reverse()
    .map((r) => ({ date: r.recorded_on.slice(5), weight: r.weight_kg }));

  const consistencyScore =
    totalQuestsCount > 0
      ? Math.round((completedQuestsCount / totalQuestsCount) * 100)
      : null;

  async function handleSaveRecord(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    setMessage(null);
    try {
      let photoPath: string | null = null;
      if (photoFile) {
        const supabase = createClient();
        const ext = photoFile.name.split(".").pop()?.toLowerCase() ?? "jpg";
        const safeExt = ["jpg", "jpeg", "png", "webp"].includes(ext) ? ext : "jpg";
        const path = `${userId}/${Date.now()}.${safeExt}`;
        const { error: uploadErr } = await supabase.storage
          .from("progress-photos")
          .upload(path, photoFile, { upsert: false });
        if (uploadErr) {
          setError(`Photo upload failed: ${uploadErr.message}`);
          return;
        }
        photoPath = path;
      }

      const res = await addProgressRecordAction({
        recorded_on: todayDateStr,
        weight_kg: weight ? Number(weight) : null,
        chest_cm: chest ? Number(chest) : null,
        waist_cm: waist ? Number(waist) : null,
        arms_cm: arms ? Number(arms) : null,
        thighs_cm: thighs ? Number(thighs) : null,
        photo_storage_path: photoPath,
        notes,
      });

      if (!res.ok) {
        setError(res.error ?? "Could not save progress record.");
        return;
      }
      setWeight("");
      setChest("");
      setWaist("");
      setArms("");
      setThighs("");
      setNotes("");
      setPhotoFile(null);
      setMessage("Progress record saved.");
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  async function handleDeletePhoto(recordId: string, path: string) {
    await deleteProgressPhotoAction(recordId, path);
    router.refresh();
  }

  return (
    <div className="mx-auto max-w-6xl space-y-7 px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 font-hud text-xs font-bold uppercase tracking-[0.18em] text-slate-400 hover:text-sky-300"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to Dashboard
          </Link>
          <p className="mt-3 flex items-center gap-1.5 font-hud text-xs font-bold uppercase tracking-[0.26em] text-sky-300">
            <LineChartIcon className="h-3.5 w-3.5" aria-hidden="true" />
            Real Data Only · Zero Fabricated Scores
          </p>
          <h1 className="holo-glow-text mt-1 font-display text-2xl font-extrabold uppercase tracking-[0.06em] text-white sm:text-3xl">
            Progress &amp; Status
          </h1>
        </div>
        <div className="flex gap-2">
          <a
            href="/api/export?format=csv"
            className="rounded-full border border-sky-400/45 bg-sky-500/10 px-4 py-2 font-hud text-xs font-bold uppercase tracking-[0.16em] text-sky-200 hover:bg-sky-500/20"
          >
            Export CSV
          </a>
          <a
            href="/api/export?format=json"
            className="rounded-full border border-purple-400/45 bg-purple-500/10 px-4 py-2 font-hud text-xs font-bold uppercase tracking-[0.16em] text-purple-200 hover:bg-purple-500/20"
          >
            Export JSON
          </a>
        </div>
      </div>

      {/* Status attributes with transparent labels & formulas */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <HoloPanel className="p-4">
          <p className="font-hud text-[10px] font-bold uppercase tracking-[0.18em] text-emerald-300">
            Consistency · Measured
          </p>
          <p className="mt-1 font-display text-2xl font-extrabold text-white">
            {consistencyScore !== null ? `${consistencyScore}%` : "Not enough data"}
          </p>
          <p className="mt-1 text-[10px] text-slate-400">
            Formula: completed quests ÷ total non-rest quests
          </p>
        </HoloPanel>
        <HoloPanel className="p-4">
          <p className="font-hud text-[10px] font-bold uppercase tracking-[0.18em] text-sky-300">
            Strength · Measured
          </p>
          <p className="mt-1 font-display text-xl font-extrabold text-white">
            {totalWorkoutsLogged >= 3
              ? `${totalWorkoutsLogged} sets logged`
              : "Not enough data"}
          </p>
          <p className="mt-1 text-[10px] text-slate-400">
            Requires ≥ 3 logged workout entries
          </p>
        </HoloPanel>
        <HoloPanel className="p-4">
          <p className="font-hud text-[10px] font-bold uppercase tracking-[0.18em] text-purple-300">
            Endurance · Game Score
          </p>
          <p className="mt-1 font-display text-xl font-extrabold text-white">
            Not enough data
          </p>
          <p className="mt-1 text-[10px] text-slate-400">
            Populates after cardio/round sessions are logged
          </p>
        </HoloPanel>
        <HoloPanel className="p-4">
          <p className="font-hud text-[10px] font-bold uppercase tracking-[0.18em] text-amber-300">
            Mobility · Game Score
          </p>
          <p className="mt-1 font-display text-xl font-extrabold text-white">
            Not enough data
          </p>
          <p className="mt-1 text-[10px] text-slate-400">
            Populates after mobility flow logs accumulate
          </p>
        </HoloPanel>
      </div>

      {/* Real-Data Charts Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        <HoloPanel className="p-6">
          <h2 className="font-display text-sm font-bold uppercase tracking-[0.08em] text-white">
            Body Weight Trend (kg)
          </h2>
          {weightSeries.length < 2 ? (
            <div className="flex h-52 items-center justify-center text-center text-xs text-slate-400">
              Not enough data yet. Log at least 2 weight entries below to see
              your trend chart.
            </div>
          ) : (
            <div className="mt-4 h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={weightSeries}>
                  <CartesianGrid stroke="rgba(255,255,255,0.08)" />
                  <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} />
                  <YAxis stroke="#94a3b8" fontSize={11} domain={["auto", "auto"]} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#060b18",
                      borderColor: "#38bdf8",
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="weight"
                    stroke="#38bdf8"
                    strokeWidth={2.5}
                    dot={{ fill: "#38bdf8" }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </HoloPanel>

        <HoloPanel className="p-6">
          <h2 className="font-display text-sm font-bold uppercase tracking-[0.08em] text-white">
            Logged Workouts &amp; Quest Breakdown
          </h2>
          {weeklyWorkoutCounts.length === 0 && questCompletionStats.length === 0 ? (
            <div className="flex h-52 items-center justify-center text-center text-xs text-slate-400">
              Not enough data yet. Log workouts or submit daily quests to view
              activity charts.
            </div>
          ) : (
            <div className="mt-4 h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={
                    weeklyWorkoutCounts.length > 0
                      ? weeklyWorkoutCounts
                      : questCompletionStats.map((q) => ({
                          week: q.status,
                          count: q.count,
                        }))
                  }
                >
                  <CartesianGrid stroke="rgba(255,255,255,0.08)" />
                  <XAxis dataKey="week" stroke="#94a3b8" fontSize={11} />
                  <YAxis stroke="#94a3b8" fontSize={11} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#060b18",
                      borderColor: "#a855f7",
                    }}
                  />
                  <Bar dataKey="count" fill="#a855f7" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </HoloPanel>
      </div>

      {/* Log Measurements + Optional Private Photo */}
      <HoloPanel className="p-6">
        <h2 className="font-display text-sm font-bold uppercase tracking-[0.1em] text-white">
          Log Measurements &amp; Optional Private Photo
        </h2>
        <p className="mt-1 text-xs text-slate-400">
          Progress photos are stored in a private Supabase bucket scoped to your
          user ID only and rendered with short-lived signed URLs.
        </p>

        {error && <p className="mt-3 text-xs text-rose-300">{error}</p>}
        {message && <p className="mt-3 text-xs text-emerald-300">{message}</p>}

        <form onSubmit={handleSaveRecord} className="mt-4 space-y-4">
          <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-5">
            <label className="text-xs">
              <span className="font-hud uppercase text-slate-400">Weight (kg)</span>
              <input
                type="number"
                step="0.1"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                placeholder="70.5"
                className="mt-1 w-full rounded-sm border border-sky-400/25 bg-[#040814] px-3 py-2 text-white"
              />
            </label>
            <label className="text-xs">
              <span className="font-hud uppercase text-slate-400">Chest (cm)</span>
              <input
                type="number"
                step="0.1"
                value={chest}
                onChange={(e) => setChest(e.target.value)}
                className="mt-1 w-full rounded-sm border border-sky-400/25 bg-[#040814] px-3 py-2 text-white"
              />
            </label>
            <label className="text-xs">
              <span className="font-hud uppercase text-slate-400">Waist (cm)</span>
              <input
                type="number"
                step="0.1"
                value={waist}
                onChange={(e) => setWaist(e.target.value)}
                className="mt-1 w-full rounded-sm border border-sky-400/25 bg-[#040814] px-3 py-2 text-white"
              />
            </label>
            <label className="text-xs">
              <span className="font-hud uppercase text-slate-400">Arms (cm)</span>
              <input
                type="number"
                step="0.1"
                value={arms}
                onChange={(e) => setArms(e.target.value)}
                className="mt-1 w-full rounded-sm border border-sky-400/25 bg-[#040814] px-3 py-2 text-white"
              />
            </label>
            <label className="text-xs">
              <span className="font-hud uppercase text-slate-400">Thighs (cm)</span>
              <input
                type="number"
                step="0.1"
                value={thighs}
                onChange={(e) => setThighs(e.target.value)}
                className="mt-1 w-full rounded-sm border border-sky-400/25 bg-[#040814] px-3 py-2 text-white"
              />
            </label>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional check-in notes..."
              className="rounded-sm border border-sky-400/25 bg-[#040814] px-3 py-2 text-xs text-white"
            />
            <label className="flex cursor-pointer items-center gap-2 rounded-sm border border-dashed border-purple-400/40 bg-[#040814] px-3 py-2 text-xs text-slate-300">
              <Camera className="h-4 w-4 text-purple-300" aria-hidden="true" />
              <span className="truncate">
                {photoFile ? photoFile.name : "Attach private photo (JPG/PNG/WebP, max 5MB)"}
              </span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                onChange={(e) => setPhotoFile(e.target.files?.[0] ?? null)}
              />
            </label>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="rounded-full border border-purple-400/70 bg-purple-600/35 px-6 py-2.5 font-hud text-xs font-bold uppercase tracking-[0.2em] text-white hover:bg-purple-600/50 disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save Progress Record"}
          </button>
        </form>
      </HoloPanel>

      {/* Saved Records & Signed Private Photos */}
      {records.length > 0 && (
        <HoloPanel className="p-6">
          <h2 className="font-display text-sm font-bold uppercase tracking-[0.1em] text-white">
            Saved Check-Ins ({records.length})
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {records.map((rec) => (
              <div
                key={rec.id}
                className="border border-white/10 bg-[#040814]/80 p-4 text-xs"
              >
                <p className="font-mono text-sky-300">{rec.recorded_on}</p>
                <p className="mt-1 text-slate-200">
                  Weight: {rec.weight_kg ?? "—"} kg · Waist: {rec.waist_cm ?? "—"} cm
                </p>
                <p className="text-slate-400">
                  Chest: {rec.chest_cm ?? "—"} · Arms: {rec.arms_cm ?? "—"} ·
                  Thighs: {rec.thighs_cm ?? "—"}
                </p>
                {rec.signedPhotoUrl && rec.photo_storage_path && (
                  <div className="relative mt-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={rec.signedPhotoUrl}
                      alt={`Private progress photo from ${rec.recorded_on}`}
                      className="h-44 w-full rounded-sm object-cover"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        void handleDeletePhoto(rec.id, rec.photo_storage_path!)
                      }
                      aria-label="Delete photo"
                      className="absolute right-2 top-2 rounded-full bg-black/75 p-1.5 text-rose-300 hover:bg-rose-600/80 hover:text-white"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </HoloPanel>
      )}
    </div>
  );
}
