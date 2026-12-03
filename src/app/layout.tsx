import type { Metadata } from "next"
import "./globals.css"
import {
  IGLESIA_NAME,
  SITE_URL,
  SITE_DESCRIPTION,
  SITE_KEYWORDS,
} from "@/lib/constant"
import { OG_IMAGE } from "@/lib/constants/seo"
import { siteOpenGraph } from "@/lib/share-metadata"

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${IGLESIA_NAME} | Comunidad Cristiana en Tortosa`,
    template: `%s | ${IGLESIA_NAME}`,
  },
  description: SITE_DESCRIPTION,
  keywords: SITE_KEYWORDS,
  authors: [{ name: IGLESIA_NAME }],
  creator: IGLESIA_NAME,
  openGraph: {
    ...siteOpenGraph,
    images: [
      {
        url: OG_IMAGE.path,
        width: OG_IMAGE.width,
        height: OG_IMAGE.height,
        alt: `${IGLESIA_NAME} - Comunidad cristiana en Terres de l'Ebre`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: IGLESIA_NAME,
    description: SITE_DESCRIPTION,
    images: [OG_IMAGE.path],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
    },
  },
  icons: {
    icon: "/favicon.ico",
    apple: "/apple-touch-icon.png",
  },
  manifest: "/manifest.webmanifest",
}

// Root layout is intentionally minimal — nested layouts provide <html> and <body>
// so that [lang]/layout.tsx can set the correct lang attribute per locale.
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return children
}
