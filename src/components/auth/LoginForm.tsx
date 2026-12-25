"use client";

import { useActionState } from "react";
import Link from "next/link";
import { AlertCircle } from "lucide-react";
import { signInAction, type AuthActionState } from "@/app/auth/actions";
import { AUTH_INPUT_CLASS, AUTH_SUBMIT_CLASS } from "./AuthFormShell";

const INITIAL_STATE: AuthActionState = { status: "idle" };

export function LoginForm({
  nextPath,
  initialError,
}: {
  nextPath?: string;
  initialError?: string;
}) {
  const [state, formAction, pending] = useActionState(
    signInAction,
    INITIAL_STATE,
  );
  const errorMessage =
    state.status === "error" ? state.message : initialError ?? null;

  return (
    <form action={formAction} className="space-y-4">
      {nextPath && <input type="hidden" name="next" value={nextPath} />}

      {errorMessage && (
        <div
          role="alert"
          className="flex items-start gap-2 border border-rose-400/40 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p>{errorMessage}</p>
        </div>
      )}

      <div>
        <label
          htmlFor="login-email"
          className="block font-hud text-xs font-bold uppercase tracking-[0.18em] text-slate-300"
        >
          Email Address
        </label>
        <input
          id="login-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder="you@example.com"
          className={AUTH_INPUT_CLASS}
        />
      </div>

      <div>
        <div className="flex items-center justify-between">
          <label
            htmlFor="login-password"
            className="block font-hud text-xs font-bold uppercase tracking-[0.18em] text-slate-300"
          >
            Password
          </label>
          <Link
            href="/forgot-password"
            className="font-hud text-[11px] font-semibold uppercase tracking-[0.14em] text-sky-300 hover:text-sky-200"
          >
            Forgot?
          </Link>
        </div>
        <input
          id="login-password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          placeholder="••••••••"
          className={AUTH_INPUT_CLASS}
        />
      </div>

      <button type="submit" disabled={pending} className={AUTH_SUBMIT_CLASS}>
        {pending ? "Signing In..." : "Sign In"}
      </button>
    </form>
  );
}
