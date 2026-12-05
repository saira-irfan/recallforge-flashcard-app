"use client";

import Link from "next/link";
import React, { useActionState } from "react";
import { AuthActionState, registerAction } from "@/app/actions/auth-actions";
import { Button } from "./Button";

const INITIAL_STATE: AuthActionState = {};

export function RegisterForm() {
  const [state, formAction, isPending] = useActionState(
    registerAction,
    INITIAL_STATE
  );

  return (
    <form
      action={formAction}
      noValidate
      className="glass space-y-5 rounded-3xl p-6 shadow-2xl shadow-indigo-200/50 sm:p-8"
    >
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
          htmlFor="register-name"
          className="mb-1.5 block text-sm font-semibold text-slate-800"
        >
          Full Name
        </label>
        <input
          id="register-name"
          name="name"
          defaultValue={state.values?.name ?? ""}
          key={`name-${state.values?.name ?? ""}`}
          type="text"
          autoComplete="name"
          required
          placeholder="e.g., Ayesha Khan"
          className={`w-full rounded-xl border px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 ${
            state.fieldErrors?.name
              ? "border-rose-400 bg-rose-50/40 focus:ring-rose-200"
              : "border-slate-300 focus:border-indigo-500 focus:ring-indigo-200"
          }`}
        />
        {state.fieldErrors?.name && (
          <p className="mt-1 text-xs font-medium text-rose-600">
            {state.fieldErrors.name}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="register-email"
          className="mb-1.5 block text-sm font-semibold text-slate-800"
        >
          Email Address
        </label>
        <input
          id="register-email"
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
          htmlFor="register-password"
          className="mb-1.5 block text-sm font-semibold text-slate-800"
        >
          Password
        </label>
        <input
          id="register-password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          placeholder="Minimum 6 characters"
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
        {isPending ? "Creating account..." : "Create Account"}
      </Button>

      <p className="text-center text-sm text-slate-600">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-semibold text-indigo-600 hover:text-indigo-700"
        >
          Sign in
        </Link>
      </p>
    </form>
  );
}
