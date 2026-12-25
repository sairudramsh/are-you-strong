"use client";

import { useActionState } from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { signUpAction, type AuthActionState } from "@/app/auth/actions";
import { AUTH_INPUT_CLASS, AUTH_SUBMIT_CLASS } from "./AuthFormShell";

const INITIAL_STATE: AuthActionState = { status: "idle" };

export function RegisterForm() {
  const [state, formAction, pending] = useActionState(
    signUpAction,
    INITIAL_STATE,
  );

  if (state.status === "success") {
    return (
      <div className="space-y-4 border border-emerald-400/40 bg-emerald-500/10 p-5 text-sm text-emerald-100">
        <div className="flex items-center gap-2 font-hud text-xs font-bold uppercase tracking-[0.2em] text-emerald-300">
          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
          Check Your Email
        </div>
        <p className="leading-relaxed">{state.message}</p>
        <Link
          href="/login"
          className="inline-block rounded-full border border-emerald-400/60 px-5 py-2 font-hud text-xs font-bold uppercase tracking-[0.18em] text-emerald-200 hover:bg-emerald-500/15"
        >
          Go to Login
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
          htmlFor="register-username"
          className="block font-hud text-xs font-bold uppercase tracking-[0.18em] text-slate-300"
        >
          Username
        </label>
        <input
          id="register-username"
          name="username"
          type="text"
          autoComplete="username"
          required
          minLength={3}
          maxLength={32}
          pattern="[a-zA-Z0-9_]+"
          placeholder="shadow_runner"
          className={AUTH_INPUT_CLASS}
        />
        <p className="mt-1 text-[11px] text-slate-500">
          3–32 characters: letters, numbers, and underscores.
        </p>
      </div>

      <div>
        <label
          htmlFor="register-email"
          className="block font-hud text-xs font-bold uppercase tracking-[0.18em] text-slate-300"
        >
          Email Address
        </label>
        <input
          id="register-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder="you@example.com"
          className={AUTH_INPUT_CLASS}
        />
      </div>

      <div>
        <label
          htmlFor="register-password"
          className="block font-hud text-xs font-bold uppercase tracking-[0.18em] text-slate-300"
        >
          Password
        </label>
        <input
          id="register-password"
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
          htmlFor="register-confirm"
          className="block font-hud text-xs font-bold uppercase tracking-[0.18em] text-slate-300"
        >
          Confirm Password
        </label>
        <input
          id="register-confirm"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          placeholder="Re-enter password"
          className={AUTH_INPUT_CLASS}
        />
      </div>

      <label className="flex items-start gap-2.5 text-xs leading-relaxed text-slate-300">
        <input
          name="isAdult"
          type="checkbox"
          required
          className="mt-0.5 h-4 w-4 rounded border-sky-400/40 bg-[#040814] accent-purple-500"
        />
        <span>
          I confirm that I am <strong>18 years or older</strong> and agree to the{" "}
          <Link href="/terms" className="text-sky-300 underline hover:text-sky-200">
            Terms
          </Link>{" "}
          and{" "}
          <Link href="/privacy" className="text-sky-300 underline hover:text-sky-200">
            Privacy Policy
          </Link>
          .
        </span>
      </label>

      <button type="submit" disabled={pending} className={AUTH_SUBMIT_CLASS}>
        {pending ? "Creating Account..." : "Create Account"}
      </button>
    </form>
  );
}
