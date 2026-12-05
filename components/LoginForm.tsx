"use client";

import Link from "next/link";
import React, { useActionState } from "react";
import { AuthActionState, loginAction } from "@/app/actions/auth-actions";
import { Button } from "./Button";

const INITIAL_STATE: AuthActionState = {};

export function LoginForm({ callbackUrl }: { callbackUrl?: string }) {
  const [state, formAction, isPending] = useActionState(
    loginAction,
    INITIAL_STATE
  );

  return (
    <form
      action={formAction}
      noValidate
      className="glass space-y-5 rounded-3xl p-6 shadow-2xl shadow-indigo-200/50 sm:p-8"
    >
      <input type="hidden" name="callbackUrl" value={callbackUrl || "/dashboard"} />

      {state.error && (
        <div
          role="alert"
          className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800"
        >
          {state.error}
        </div>
      )}

      <div>
        <label
          htmlFor="login-email"
          className="mb-1.5 block text-sm font-semibold text-slate-800"
        >
          Email Address
        </label>
        <input
          id="login-email"
          name="email"
          defaultValue={state.values?.email ?? ""}
          key={`email-${state.values?.email ?? ""}`}
          type="email"
          autoComplete="email"
          required
          placeholder="you@example.com"
          className={`w-full rounded-xl border px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 ${
            state.fieldErrors?.email
              ? "border-rose-400 bg-rose-50/40 focus:ring-rose-200"
              : "border-slate-300 focus:border-indigo-500 focus:ring-indigo-200"
          }`}
        />
        {state.fieldErrors?.email && (
          <p className="mt-1 text-xs font-medium text-rose-600">
            {state.fieldErrors.email}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="login-password"
          className="mb-1.5 block text-sm font-semibold text-slate-800"
        >
          Password
        </label>
        <input
          id="login-password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          placeholder="Enter your password"
          className={`w-full rounded-xl border px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 ${
            state.fieldErrors?.password
              ? "border-rose-400 bg-rose-50/40 focus:ring-rose-200"
              : "border-slate-300 focus:border-indigo-500 focus:ring-indigo-200"
          }`}
        />
        {state.fieldErrors?.password && (
          <p className="mt-1 text-xs font-medium text-rose-600">
            {state.fieldErrors.password}
          </p>
        )}
      </div>

      <Button
        type="submit"
        variant="primary"
        size="lg"
        className="w-full"
        disabled={isPending}
      >
        {isPending ? "Signing in..." : "Sign In"}
      </Button>

      <p className="text-center text-sm text-slate-600">
        Don&rsquo;t have an account?{" "}
        <Link
          href="/register"
          className="font-semibold text-indigo-600 hover:text-indigo-700"
        >
          Create one here
        </Link>
      </p>
    </form>
  );
}
