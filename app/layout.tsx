import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { auth } from "@/auth";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { StudyProvider } from "@/components/StudyProvider";
import {
  getUserStudySnapshot,
  getVisibleDecksForUser,
} from "@/lib/deck-service";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "RecallForge | Full-Stack Active-Recall Study App",
    template: "%s | RecallForge",
  },
  description:
    "Full-stack flashcard study platform with Prisma, Next.js 16 Server Components, role-based access control, and persistent mastery tracking.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await auth();
  const sessionUser = session?.user?.id
    ? {
        id: session.user.id,
        name: session.user.name ?? "Learner",
        email: session.user.email ?? "",
        role: session.user.role,
      }
    : null;

  const [initialDecks, snapshot] = await Promise.all([
    getVisibleDecksForUser(sessionUser?.id, sessionUser?.role),
    sessionUser
      ? getUserStudySnapshot(sessionUser.id)
      : Promise.resolve({
          dailyGoal: 20,
          progressByDeck: {},
          favoriteDeckIds: [],
        }),
  ]);

  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col text-slate-900">
        <StudyProvider
          key={sessionUser?.id ?? "guest"}
          sessionUser={sessionUser}
          initialDecks={initialDecks}
          initialProgressByDeck={snapshot.progressByDeck}
          initialFavoriteDeckIds={snapshot.favoriteDeckIds}
          initialDailyGoal={snapshot.dailyGoal}
        >
          <Navbar brandName="RecallForge" />
          <main className="flex-1">{children}</main>
          <Footer />
        </StudyProvider>
      </body>
    </html>
  );
}
