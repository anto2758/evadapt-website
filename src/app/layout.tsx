import { type Metadata, type Viewport } from "next";
import "./globals.css";
import { PropsWithChildren } from "react";
import { SITE_DESCRIPTION, SITE_NAME, SITE_TITLE, SITE_URL } from "@/lib/seo";
import { fontInter, fontLora } from "./fonts";

export const metadata: Metadata = {
  metadataBase: SITE_URL,
  applicationName: SITE_NAME,
  title: {
    default: SITE_TITLE,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  icons: {
    icon: [
      {
        url: "/favicon.ico",
        type: "image/x-icon",
        sizes: "16x16 32x32 48x48 64x64 96x96",
      },
      { url: "/evadapt-logo-128.png", type: "image/png", sizes: "128x128" },
      { url: "/icon.png", type: "image/png", sizes: "192x192" },
      { url: "/evadapt-logo.png", type: "image/png", sizes: "564x564" },
    ],
    shortcut: "/favicon.ico",
    apple: [{ url: "/apple-icon.png", type: "image/png", sizes: "180x180" }],
  },
};

// Matches Graphite: the marketing page does not use browser pinch-zoom.
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({ children }: PropsWithChildren) {
  return (
    <html lang="en" className={`${fontInter.variable} ${fontLora.variable}`}>
      <body>{children}</body>
    </html>
  );
}
