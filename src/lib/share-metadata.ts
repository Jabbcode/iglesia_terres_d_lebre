import type { Metadata } from "next"

import { IGLESIA_NAME, SITE_DESCRIPTION, SITE_URL } from "@/lib/constant"
import { OG_IMAGE } from "@/lib/constants/seo"

type OpenGraph = NonNullable<Metadata["openGraph"]>

export const siteOpenGraph: OpenGraph = {
  type: "website",
  locale: "es_ES",
  url: SITE_URL,
  siteName: IGLESIA_NAME,
  title: IGLESIA_NAME,
  description: SITE_DESCRIPTION,
}

interface ShareMetadataOptions {
  title: string
  description: string
  openGraph?: OpenGraph
}

export function shareMetadata(
  dict: { seo: { ogImageAlt: string } },
  { title, description, openGraph = siteOpenGraph }: ShareMetadataOptions
): Required<Pick<Metadata, "openGraph" | "twitter">> {
  const url = `${SITE_URL}${OG_IMAGE.path}`
  const alt = dict.seo.ogImageAlt

  return {
    openGraph: {
      ...openGraph,
      images: [{ url, width: OG_IMAGE.width, height: OG_IMAGE.height, alt }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [{ url, alt }],
    },
  }
}
