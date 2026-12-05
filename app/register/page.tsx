import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth, googleEnabled } from "@/auth";
import { GoogleButton } from "@/components/GoogleButton";
import { Badge } from "@/components/Badge";
import { RegisterForm } from "@/components/RegisterForm";
import { ROLE_HOME } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Register",
  description: "Create a free RecallForge account to save decks and build custom flashcards.",
};

export default async function RegisterPage() {
  const session = await auth();
  if (session?.user) {
    redirect(ROLE_HOME[session.user.role] ?? "/dashboard");
  }

  return (
    <div className="mx-auto max-w-md space-y-6 px-4 py-14 sm:px-6">
      <div className="text-center">
        <Badge label="Join RecallForge" tone="indigo" size="md" />
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900">
          Create your account
        </h1>
        <p className="mt-1.5 text-sm text-slate-600">
          Start saving your study progress and building custom flashcard decks.
        </p>
      </div>

      {googleEnabled && <GoogleButton />}
      <RegisterForm />
    </div>
  );
}
