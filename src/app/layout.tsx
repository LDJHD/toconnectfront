import "./globals.css";
import "@/styles/toconnect.css";

import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import Providers from "@/store/Provider";
import { Loader } from "@/components/loader";
import { BRAND } from "@/lib/brand";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: (() => { try { return new URL(process.env.NEXT_PUBLIC_URL || "http://localhost:3000"); } catch { return new URL("http://localhost:3000"); } })(),
  title: {
    default: `${BRAND.name} — Abonnements streaming & boutique en ligne`,
    template: `%s | ${BRAND.name}`,
  },
  description: BRAND.description,
  icons: { icon: "/favicon.png", apple: "/apple-touch-icon.png" },
  manifest: "/manifest.json",
  openGraph: {
    title: `${BRAND.name} — Streaming & Boutique`,
    description: BRAND.description,
    images: ["/assets/img/logo/toconnect-logo.png"],
    locale: "fr_FR",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#267A58",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={jakarta.variable} data-scroll-behavior="smooth">
      <body style={{ background: "none" }}>
        <Loader>
          <Providers>{children}</Providers>
        </Loader>
      </body>
    </html>
  );
}
