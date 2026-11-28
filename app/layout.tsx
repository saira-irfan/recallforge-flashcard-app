import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { StudyProvider } from "@/components/StudyProvider";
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
    default: "RecallForge | Active-Recall Flashcard Study App",
    template: "%s | RecallForge",
  },
  description:
    "Study smarter with interactive flashcard decks, card flipping, known/review tracking, and custom deck creation built in Next.js 16.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col text-slate-900">
        <StudyProvider>
          <Navbar brandName="RecallForge" />
          <main className="flex-1">{children}</main>
          <Footer />
        </StudyProvider>
      </body>
    </html>
  );
}
