import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth, googleEnabled } from "@/auth";
import { GoogleButton } from "@/components/GoogleButton";
import { Badge } from "@/components/Badge";
import { LoginForm } from "@/components/LoginForm";
import { ROLE_HOME } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Login",
  description: "Sign in to RecallForge to sync your flashcards and mastery progress.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string }>;
}) {
  const session = await auth();
  if (session?.user) {
    redirect(ROLE_HOME[session.user.role] ?? "/dashboard");
  }

  const { callbackUrl } = await searchParams;

  return (
    <div className="mx-auto max-w-md space-y-6 px-4 py-14 sm:px-6">
      <div className="text-center">
        <Badge label="RecallForge Account" tone="indigo" size="md" />
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900">
          Welcome back
        </h1>
        <p className="mt-1.5 text-sm text-slate-600">
          Sign in with your email and password to access your study dashboard.
        </p>
      </div>

      {callbackUrl && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-800">
          Please log in to continue to{" "}
          <span className="font-mono font-bold">{callbackUrl}</span>.
        </div>
      )}

      {googleEnabled && <GoogleButton callbackUrl={callbackUrl} />}
      <LoginForm callbackUrl={callbackUrl} />
    </div>
  );
}
