import { describe, expect, it } from "vitest"

import { metadata as rootMetadata } from "@/app/layout"
import { IGLESIA_NAME, SITE_DESCRIPTION } from "@/lib/constant"
import { shareMetadata, siteOpenGraph } from "@/lib/share-metadata"
import { getDictionary } from "@/dictionaries"
import { locales } from "@/lib/i18n/config"

const URL_IMAGEN = "https://www.ibterresdelebre.com/og-image.jpg"

const ALT_ESPERADO = {
  es: "Logotipo de la Iglesia Bíblica Terres de l'Ebre sobre una fotografía de un culto",
  ca: "Logotip de la Iglesia Bíblica Terres de l'Ebre sobre una fotografia d'un culte",
  en: "Logo of Iglesia Bíblica Terres de l'Ebre over a photo of a church service",
} as const

describe.each(locales)("shareMetadata (%s)", (lang) => {
  it("fija la imagen de og:image con URL absoluta, tamaño y alt del idioma", async () => {
    const dict = await getDictionary(lang)

    const { openGraph } = shareMetadata(dict, { title: "T", description: "D" })

    expect(openGraph?.images).toEqual([
      { url: URL_IMAGEN, width: 1200, height: 630, alt: ALT_ESPERADO[lang] },
    ])
  })

  it("define la tarjeta de X con imagen, título y descripción recibidos", async () => {
    const dict = await getDictionary(lang)

    const { twitter } = shareMetadata(dict, { title: "T", description: "D" })

    expect(twitter).toEqual({
      card: "summary_large_image",
      title: "T",
      description: "D",
      images: [{ url: URL_IMAGEN, alt: ALT_ESPERADO[lang] }],
    })
  })
})

describe("shareMetadata (openGraph)", () => {
  it("sin openGraph explícito hereda los valores del sitio", async () => {
    const dict = await getDictionary("es")

    const { openGraph } = shareMetadata(dict, { title: "T", description: "D" })

    expect(openGraph).toMatchObject({
      title: IGLESIA_NAME,
      description: SITE_DESCRIPTION,
    })
  })

  it("con openGraph explícito lo conserva y añade las imágenes", async () => {
    const dict = await getDictionary("es")

    const { openGraph } = shareMetadata(dict, {
      title: "T",
      description: "D",
      openGraph: {
        title: "Propio",
        description: "Mío",
        url: "https://x.test/es",
      },
    })

    expect(openGraph).toMatchObject({
      title: "Propio",
      description: "Mío",
      url: "https://x.test/es",
    })
    expect(openGraph?.images).toHaveLength(1)
  })
})

describe("layout raíz", () => {
  it("su openGraph conserva los campos de siteOpenGraph", () => {
    expect(rootMetadata.openGraph).toMatchObject(siteOpenGraph)
  })
})
