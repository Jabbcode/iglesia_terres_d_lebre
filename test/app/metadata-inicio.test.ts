import { readFileSync, readdirSync } from "node:fs"
import path from "node:path"

import { describe, expect, it, vi } from "vitest"

import { generateMetadata } from "@/app/[lang]/(public)/page"

vi.mock("@/modules/eventos", async () => {
  const { eventosMock } = await import("../mocks/servicios-publicos.mock")

  return eventosMock
})
vi.mock("@/modules/config", async () => {
  const { configMock } = await import("../mocks/servicios-publicos.mock")

  return configMock
})

const URL_IMAGEN = "https://www.ibterresdelebre.com/og-image.jpg"

const ESPERADO = {
  es: {
    title: "Iglesia Bíblica en Tortosa y Terres de l'Ebre | Horarios",
    titleLength: 56,
    description:
      "Iglesia bíblica cristiana en Tortosa y Terres de l'Ebre. Cultos, estudios bíblicos y actividades para toda la familia. Consulta los horarios y ven a conocernos.",
    descriptionLength: 160,
    alt: "Logotipo de la Iglesia Bíblica Terres de l'Ebre sobre una fotografía de un culto",
  },
  ca: {
    title: "Església Bíblica a Tortosa i Terres de l'Ebre | Horaris",
    titleLength: 55,
    description:
      "Església bíblica cristiana a Tortosa i Terres de l'Ebre. Cultes, estudis bíblics i activitats per a tota la família. Consulta els horaris i vine a conèixer-nos.",
    descriptionLength: 160,
    alt: "Logotip de la Iglesia Bíblica Terres de l'Ebre sobre una fotografia d'un culte",
  },
  en: {
    title: "Bible Church in Tortosa and Terres de l'Ebre | Services",
    titleLength: 55,
    description:
      "Christian Bible church in Tortosa and Terres de l'Ebre. Services, Bible studies and activities for the whole family. Check our schedule and come meet us.",
    descriptionLength: 153,
    alt: "Logo of Iglesia Bíblica Terres de l'Ebre over a photo of a church service",
  },
} as const

const idiomas = ["es", "ca", "en"] as const

function metadataDe(lang: string) {
  return generateMetadata({ params: Promise.resolve({ lang }) })
}

describe.each(idiomas)("metadatos de la página de inicio (%s)", (lang) => {
  const esperado = ESPERADO[lang]

  it("el título es exacto, sin sufijo de marca y de 60 caracteres como máximo", async () => {
    const metadata = await metadataDe(lang)

    expect(metadata.title).toEqual({ absolute: esperado.title })
    expect([...esperado.title]).toHaveLength(esperado.titleLength)
    expect(esperado.titleLength).toBeLessThanOrEqual(60)
  })

  it("la descripción es exacta y tiene entre 140 y 160 caracteres", async () => {
    const metadata = await metadataDe(lang)
    const length = [...String(metadata.description)].length

    expect(metadata.description).toBe(esperado.description)
    expect(length).toBe(esperado.descriptionLength)
    expect(length).toBeGreaterThanOrEqual(140)
    expect(length).toBeLessThanOrEqual(160)
  })

  it("og:title y og:description coinciden con el título y la descripción", async () => {
    const metadata = await metadataDe(lang)

    expect(metadata.openGraph).toMatchObject({
      title: esperado.title,
      description: esperado.description,
    })
  })

  it("la tarjeta de X repite título y descripción e incluye la imagen con su alt", async () => {
    const metadata = await metadataDe(lang)

    expect(metadata.twitter).toMatchObject({
      card: "summary_large_image",
      title: esperado.title,
      description: esperado.description,
      images: [{ url: URL_IMAGEN, alt: esperado.alt }],
    })
  })

  it("og:image lleva URL absoluta, 1200x630 y el alt del idioma", async () => {
    const metadata = await metadataDe(lang)

    expect(metadata.openGraph?.images).toEqual([
      { url: URL_IMAGEN, width: 1200, height: 630, alt: esperado.alt },
    ])
  })
})

describe("uso de home.title y home.description", () => {
  it("no se usan en ningún componente visible", () => {
    const root = path.resolve(__dirname, "../../src")
    const archivos = readdirSync(root, { recursive: true, encoding: "utf8" })
      .filter((f) => /\.tsx?$/.test(f))
      .filter((f) => !f.replaceAll("\\", "/").startsWith("dictionaries/"))

    const usos = archivos.filter((f) =>
      /home\.(title|description)\b/.test(
        readFileSync(path.join(root, f), "utf8")
      )
    )

    expect(usos).toEqual([])
  })
})
