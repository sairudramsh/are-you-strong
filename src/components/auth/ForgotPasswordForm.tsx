"use client";

import { useActionState } from "react";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { forgotPasswordAction, type AuthActionState } from "@/app/auth/actions";
import { AUTH_INPUT_CLASS, AUTH_SUBMIT_CLASS } from "./AuthFormShell";

const INITIAL_STATE: AuthActionState = { status: "idle" };

export function ForgotPasswordForm() {
  const [state, formAction, pending] = useActionState(
    forgotPasswordAction,
    INITIAL_STATE,
  );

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

      {state.status === "success" && state.message && (
        <div className="flex items-start gap-2 border border-emerald-400/40 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-200">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p>{state.message}</p>
        </div>
      )}

      <div>
        <label
          htmlFor="forgot-email"
          className="block font-hud text-xs font-bold uppercase tracking-[0.18em] text-slate-300"
        >
          Account Email
        </label>
        <input
          id="forgot-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder="you@example.com"
          className={AUTH_INPUT_CLASS}
        />
      </div>

      <button type="submit" disabled={pending} className={AUTH_SUBMIT_CLASS}>
        {pending ? "Sending Link..." : "Send Reset Link"}
      </button>
    </form>
  );
}
