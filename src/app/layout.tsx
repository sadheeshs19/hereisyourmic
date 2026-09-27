import type { Metadata } from "next";
import { Bricolage_Grotesque, Saira } from "next/font/google";
import "./globals.css";

// One family for display and body; the opsz and wdth axes let headlines run
// tight and condensed while body text stays open and readable.
const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  axes: ["opsz", "wdth"],
  variable: "--font-sans",
  display: "swap",
});

// Angular condensed italic for the main headline only: fast and sharp.
const saira = Saira({
  subsets: ["latin"],
  style: ["italic"],
  axes: ["wdth"],
  variable: "--font-speed",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
const title = "Here Is Your Mic — Become Dangerously Articulate";
const description =
  "Speak 60 seconds daily. Sharpen your voice. Build real confidence with Here Is Your Mic challenges.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description,
  keywords: [
    "impromptu speaking",
    "public speaking practice",
    "speaking challenge",
    "confidence coaching",
    "AI speech analysis",
    "daily speaking practice",
  ],
  applicationName: "Here Is Your Mic",
  robots: { index: true, follow: true },
  openGraph: {
    title,
    description,
    url: siteUrl,
    siteName: "Here Is Your Mic",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${bricolage.variable} ${saira.variable}`}>
      <body>{children}</body>
    </html>
  );
}
