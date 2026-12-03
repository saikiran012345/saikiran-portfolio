import type { Metadata, Viewport } from "next";
import { Interactions } from "@/components/Interactions";
import { portfolioUrl } from "@/lib/resume";
import { site } from "@/lib/site";
import "@fontsource-variable/schibsted-grotesk";
import "@fontsource-variable/hanken-grotesk";
import "@fontsource/ibm-plex-mono/400.css";
import "./globals.css";

export const metadata: Metadata = {
  title: `${site.title} · AI full stack and automation`,
  description: site.description,
  metadataBase: new URL(portfolioUrl),
  // Preview card shown when the link is shared on LinkedIn, WhatsApp, Slack or X.
  openGraph: {
    type: "website",
    siteName: site.title,
    title: `${site.title} · AI full stack and automation`,
    description: site.description,
    images: [{ url: "/og-home.jpg", width: 1200, height: 630, alt: "Palle Saikiran Reddy, AI full stack developer in Hyderabad" }],
  },
  twitter: { card: "summary_large_image", images: ["/og-home.jpg"] },
};

export const viewport: Viewport = {
  themeColor: "#0b1112",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-mint focus:px-4 focus:py-2 focus:text-ink"
        >
          Skip to content
        </a>
        <Interactions />
        {children}
      </body>
    </html>
  );
}
