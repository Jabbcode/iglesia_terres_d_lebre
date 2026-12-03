export const revalidate = 86400
import { Metadata } from "next"

import { Hero } from "@/components/sections/hero"
import { NextService } from "@/components/sections/next-service"
import { Community } from "@/components/sections/community"
import { CtaNew } from "@/components/sections/cta-new"
import { UpcomingEvents } from "@/components/sections/upcoming-events"
import { SITE_URL } from "@/lib/constant"
import { getDictionary } from "@/dictionaries"
import { locales, type Locale } from "@/lib/i18n/config"
import { organizationSchema, eventSchema } from "@/lib/json-ld"
import { shareMetadata } from "@/lib/share-metadata"
import { eventoService } from "@/modules/eventos"
import { configService } from "@/modules/config"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>
}): Promise<Metadata> {
  const { lang: langStr } = await params
  const lang = langStr as Locale
  const dict = await getDictionary(lang)

  const { title, description } = dict.home

  return {
    title: { absolute: title },
    description,
    alternates: {
      canonical: `${SITE_URL}/${lang}`,
      languages: Object.fromEntries(
        locales.map((l) => [l, `${SITE_URL}/${l}`])
      ),
    },
    ...shareMetadata(dict, {
      title,
      description,
      openGraph: { title, description, url: `${SITE_URL}/${lang}` },
    }),
  }
}

export default async function Home({
  params,
}: {
  params: Promise<{ lang: string }>
}) {
  const { lang: langStr } = await params
  const lang = langStr as Locale
  const [dict, eventos, config] = await Promise.all([
    getDictionary(lang),
    eventoService.getProximosPublic(lang),
    configService.getPublicCached(),
  ])

  const jsonLd = [
    organizationSchema(),
    ...eventos.slice(0, 5).map((e) => eventSchema(e)),
  ]

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Hero lang={lang} dict={dict} videoHero={config?.videoHero ?? null} />
      <NextService lang={lang} dict={dict} />
      <Community lang={lang} dict={dict} />
      <CtaNew lang={lang} dict={dict} />
      <UpcomingEvents eventos={eventos} lang={lang} dict={dict} />
    </>
  )
}
