export const revalidate = 86400
import type { Metadata } from "next"

import { Schedule } from "@/components/sections/schedule"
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
    title: dict.schedule.title,
    description: dict.schedule.description,
    ...shareMetadata(dict, {
      title: dict.schedule.title,
      description: dict.schedule.description,
    }),
    alternates: {
      canonical: `${SITE_URL}/${lang}/horarios`,
      languages: Object.fromEntries(
        locales.map((l) => [l, `${SITE_URL}/${l}/horarios`])
      ),
    },
  }
}

export default async function SchedulePage({
  params,
}: {
  params: Promise<{ lang: string }>
}) {
  const { lang: langStr } = await params
  const lang = langStr as Locale
  const dict = await getDictionary(lang)
  return <Schedule lang={lang} dict={dict} />
}
