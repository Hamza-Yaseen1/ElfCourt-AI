import type { Metadata, Viewport } from "next";
import { Caveat, Fraunces, Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/layout/navbar";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const fraunces = Fraunces({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["600", "700"],
});

const caveat = Caveat({
  variable: "--font-accent",
  subsets: ["latin"],
  weight: ["500", "600"],
});

const siteUrl =
  process.env.SITE_URL?.trim() ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim()
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL.trim()}`
    : undefined);

function parseSiteUrl(value: string | undefined): URL | undefined {
  if (!value) return undefined;
  try {
    return new URL(value);
  } catch {
    return undefined;
  }
}

const socialDescription =
  "Discover personalized Christmas gifts as three AI-powered elves debate their recommendations and Santa delivers the final verdict.";

export const metadata: Metadata = {
  // Without a site URL, Next.js falls back to localhost in development.
  metadataBase: parseSiteUrl(siteUrl),
  title: {
    default: "ElfCourt AI — Three Elves Argue. Santa Decides.",
    template: "%s | ElfCourt AI",
  },
  description: socialDescription,
  applicationName: "ElfCourt AI",
  openGraph: {
    title: "ElfCourt AI — Three Elves Argue. Santa Decides.",
    description: socialDescription,
    type: "website",
    siteName: "ElfCourt AI",
    images: [
      {
        url: "/images/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "ElfCourt AI - three elves argue, Santa decides.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "ElfCourt AI — Three Elves Argue. Santa Decides.",
    description: socialDescription,
    images: ["/images/og-image.jpg"],
  },
};

export const viewport: Viewport = {
  themeColor: "#06281C",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${fraunces.variable} ${caveat.variable} h-full`}
    >
      <body className="min-h-full bg-bg text-text antialiased">
        <Navbar />
        {children}
      </body>
    </html>
  );
}
