import type { Metadata } from "next";
import { Heebo } from "next/font/google";
import "./globals.css";

// Heebo covers both alphabets, so Hebrew and English render in one type family
// instead of the browser falling back to a mismatched system font for Hebrew.
const heebo = Heebo({
  variable: "--font-hebrew-sans",
  subsets: ["latin", "hebrew"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Hebrew Flashcards · Citizen Café",
  description:
    "Study Hebrew vocabulary with flashcards, organised by tier, level and content pack.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // The interface is in English, so the document stays LTR. Only the Hebrew
  // word itself is marked `lang="he" dir="rtl"` — see Flashcard.tsx.
  return (
    <html lang="en" className={`${heebo.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">{children}</body>
    </html>
  );
}
