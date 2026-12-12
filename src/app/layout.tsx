import type { Metadata, Viewport } from "next";
import { Caveat, Fraunces, Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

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

export const metadata: Metadata = {
  title: {
    default: "ElfCourt AI | Festive gift ideas with a verdict",
    template: "%s | ElfCourt AI",
  },
  description:
    "Tell ElfCourt AI about your recipient and budget. Three elves debate, and Santa delivers one thoughtful gift verdict.",
  applicationName: "ElfCourt AI",
  openGraph: {
    title: "ElfCourt AI",
    description:
      "A festive AI gift finder where three elves debate and Santa delivers the final verdict.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "ElfCourt AI",
    description:
      "Three elves debate. Santa decides. You get a thoughtful gift idea.",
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
      <body className="min-h-full bg-bg text-text antialiased">{children}</body>
    </html>
  );
}
