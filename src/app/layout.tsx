import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";
import { ThemeProvider } from "@/providers/theme-provider";
import { SITE } from "@/lib/seo";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: "NEXUS — AI-Native Engineering Control Plane",
    template: "%s · NEXUS",
  },
  description: SITE.description,
  applicationName: SITE.name,
  category: "technology",
  keywords: [
    "developer platform", "internal developer platform", "service catalog",
    "observability", "CI/CD", "deployments", "feature flags", "incident management",
    "DORA metrics", "engineering analytics", "AI engineering", "platform engineering",
  ],
  authors: [{ name: SITE.name, url: SITE.url }],
  creator: SITE.name,
  publisher: SITE.name,
  alternates: { canonical: "/" },
  openGraph: {
    title: "NEXUS — AI-Native Engineering Control Plane",
    description: "Build. Ship. Observe. Improve. AI-native infrastructure for modern engineering teams.",
    siteName: SITE.name,
    type: "website",
    locale: "en_US",
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: "NEXUS — AI-Native Engineering Control Plane",
    description: "Build. Ship. Observe. Improve.",
  },
  robots: { index: true, follow: true },
  icons: { icon: "/logo.svg" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0b0d10" },
    { media: "(prefers-color-scheme: light)", color: "#f4f6f8" },
  ],
  colorScheme: "dark light",
};

const structuredData = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: SITE.name,
  applicationCategory: "DeveloperApplication",
  operatingSystem: "Web",
  description: SITE.description,
  url: SITE.url,
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  featureList: [
    "Service catalog",
    "Deployment orchestration",
    "Observability (metrics, logs, traces)",
    "Web performance monitoring",
    "Incident response and postmortems",
    "Feature flags and progressive delivery",
    "AI engineering assistant",
  ],
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // The proxy generates a per-request CSP nonce. Reading headers opts every
  // page into dynamic rendering, which is required for nonce-based CSP.
  const nonce = (await headers()).get("x-nonce") ?? undefined;

  return (
    <html lang="en" suppressHydrationWarning className="dark">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        <ThemeProvider nonce={nonce}>
          {children}
          <Toaster position="bottom-right" />
        </ThemeProvider>
        <script
          type="application/ld+json"
          nonce={nonce}
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      </body>
    </html>
  );
}
