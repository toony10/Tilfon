import type { Metadata, Viewport } from "next";
import { Figtree, Rubik, Spline_Sans_Mono } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";

// No size-adjusted fallbacks for the first two: they are Arial, which has
// Arabic letters of its own and would come before the Arabic font below.
const figtree = Figtree({ subsets: ["latin"], variable: "--font-figtree", adjustFontFallback: false });
const mono = Spline_Sans_Mono({ subsets: ["latin"], variable: "--font-spline", adjustFontFallback: false });
const arabic = Rubik({ subsets: ["arabic"], variable: "--font-arabic" });

export const metadata: Metadata = {
  title: "Tilfon, a phone input for React and Next.js",
  description:
    "A phone number input for React and Next.js, in Arabic and English. People type their number their own way, and your app always gets one clean value.",
};

export const viewport: Viewport = { themeColor: "#ffd21e" };

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${figtree.variable} ${mono.variable} ${arabic.variable}`}>
      <body>{children}</body>
    </html>
  );
}
