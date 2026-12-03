export const revalidate = 86400
import type { Metadata } from "next"

import { Beliefs } from "@/components/sections/beliefs"
import { getDictionary } from "@/dictionaries"
import { locales, type Locale } from "@/lib/i18n/config"
import { SITE_URL } from "@/lib/constant"
import { shareMetadata } from "@/lib/share-metadata"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>
}): Promise<Metadata> {
  const { lang: langStr } = await params
  const lang = langStr as Locale
  const dict = await getDictionary(lang)

  return {
    title: dict.beliefs.title,
    description: dict.beliefs.description,
    ...shareMetadata(dict, {
      title: dict.beliefs.title,
      description: dict.beliefs.description,
    }),
    alternates: {
      canonical: `${SITE_URL}/${lang}/creencias`,
      languages: Object.fromEntries(
        locales.map((l) => [l, `${SITE_URL}/${l}/creencias`])
      ),
    },
  }
}

export default async function BeliefsPage({
  params,
}: {
  params: Promise<{ lang: string }>
}) {
  const { lang: langStr } = await params
  const lang = langStr as Locale
  const dict = await getDictionary(lang)
  return <Beliefs lang={lang} dict={dict} />
}
