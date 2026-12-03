import { describe, expect, it, vi } from "vitest"

import { generateMetadata as contacto } from "@/app/[lang]/(public)/contacto/page"
import { generateMetadata as creencias } from "@/app/[lang]/(public)/creencias/page"
import { generateMetadata as galeria } from "@/app/[lang]/(public)/galeria/page"
import { generateMetadata as horarios } from "@/app/[lang]/(public)/horarios/page"
import { generateMetadata as nosotros } from "@/app/[lang]/(public)/nosotros/page"
import { metadata as rootMetadata } from "@/app/layout"
import { IGLESIA_NAME, SITE_DESCRIPTION } from "@/lib/constant"

import {
  BASELINE_METADATOS,
  PAGINAS_BASE,
  type Idioma,
  type PaginaBase,
} from "../fixtures/baseline-metadatos"

vi.mock("@/modules/galeria", async () => {
  const { galeriaMock } = await import("../mocks/servicios-publicos.mock")

  return galeriaMock
})

const URL_IMAGEN = "https://www.ibterresdelebre.com/og-image.jpg"

const ALT: Record<Idioma, string> = {
  es: "Logotipo de la Iglesia Bíblica Terres de l'Ebre sobre una fotografía de un culto",
  ca: "Logotip de la Iglesia Bíblica Terres de l'Ebre sobre una fotografia d'un culte",
  en: "Logo of Iglesia Bíblica Terres de l'Ebre over a photo of a church service",
}

const GENERADORES = {
  nosotros,
  contacto,
  creencias,
  horarios,
  galeria,
} as const

const idiomas: Idioma[] = ["es", "ca", "en"]

const casos = idiomas.flatMap((lang) =>
  PAGINAS_BASE.map((pagina) => [lang, pagina] as [Idioma, PaginaBase])
)

function metadataDe(pagina: PaginaBase, lang: Idioma) {
  return GENERADORES[pagina]({ params: Promise.resolve({ lang }) })
}

describe.each(casos)("metadatos de %s/%s", (lang, pagina) => {
  const base = BASELINE_METADATOS[lang][pagina]

  it("conserva el título y la descripción de la línea base", async () => {
    const metadata = await metadataDe(pagina, lang)

    expect(metadata.title).toBe(base.title)
    expect(metadata.description).toBe(base.description)
  })

  it("el título servido es el de la línea base más el sufijo de marca", async () => {
    const metadata = await metadataDe(pagina, lang)
    const template = (rootMetadata.title as { template: string }).template

    expect(template.replace("%s", String(metadata.title))).toBe(
      `${base.title} | ${IGLESIA_NAME}`
    )
  })

  it("conserva og:title y og:description heredados del sitio", async () => {
    const metadata = await metadataDe(pagina, lang)

    expect(metadata.openGraph).toMatchObject({
      title: IGLESIA_NAME,
      description: SITE_DESCRIPTION,
    })
  })

  it("añade la imagen de og:image con URL absoluta, tamaño y alt del idioma", async () => {
    const metadata = await metadataDe(pagina, lang)

    expect(metadata.openGraph?.images).toEqual([
      { url: URL_IMAGEN, width: 1200, height: 630, alt: ALT[lang] },
    ])
  })

  it("la tarjeta de X usa título y descripción de la línea base sin sufijo", async () => {
    const metadata = await metadataDe(pagina, lang)

    expect(metadata.twitter).toMatchObject({
      card: "summary_large_image",
      title: base.title,
      description: base.description,
      images: [{ url: URL_IMAGEN, alt: ALT[lang] }],
    })
  })
})
