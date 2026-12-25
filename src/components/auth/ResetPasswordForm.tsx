"use client";

import { useActionState } from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { resetPasswordAction, type AuthActionState } from "@/app/auth/actions";
import { AUTH_INPUT_CLASS, AUTH_SUBMIT_CLASS } from "./AuthFormShell";

const INITIAL_STATE: AuthActionState = { status: "idle" };

export function ResetPasswordForm() {
  const [state, formAction, pending] = useActionState(
    resetPasswordAction,
    INITIAL_STATE,
  );

  if (state.status === "success") {
    return (
      <div className="space-y-4 border border-emerald-400/40 bg-emerald-500/10 p-5 text-sm text-emerald-100">
        <div className="flex items-center gap-2 font-hud text-xs font-bold uppercase tracking-[0.2em] text-emerald-300">
          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
          Password Updated
        </div>
        <p>{state.message}</p>
        <Link
          href="/dashboard"
          className="inline-block rounded-full border border-emerald-400/60 px-5 py-2 font-hud text-xs font-bold uppercase tracking-[0.18em] text-emerald-200 hover:bg-emerald-500/15"
        >
          Open Dashboard
        </Link>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-4">
      {state.status === "error" && state.message && (
        <div
          role="alert"
          className="flex items-start gap-2 border border-rose-400/40 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p>{state.message}</p>
        </div>
      )}

      <div>
        <label
          htmlFor="reset-password"
          className="block font-hud text-xs font-bold uppercase tracking-[0.18em] text-slate-300"
        >
          New Password
        </label>
        <input
          id="reset-password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          placeholder="At least 8 characters"
          className={AUTH_INPUT_CLASS}
        />
      </div>

      <div>
        <label
          htmlFor="reset-confirm"
          className="block font-hud text-xs font-bold uppercase tracking-[0.18em] text-slate-300"
        >
          Confirm New Password
        </label>
        <input
          id="reset-confirm"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          placeholder="Re-enter new password"
          className={AUTH_INPUT_CLASS}
        />
      </div>

      <button type="submit" disabled={pending} className={AUTH_SUBMIT_CLASS}>
        {pending ? "Updating Password..." : "Update Password"}
      </button>
    </form>
  );
}
