import { describe, it, expect } from "vitest"

import robots from "@/app/robots"
import sitemap from "@/app/sitemap"
import { SITE_URL } from "@/lib/constant"

const DOMINIO_PRODUCCION = "https://www.ibterresdelebre.com"

describe("URLs base del SEO", () => {
  it("SITE_URL apunta al dominio de producción", () => {
    expect(SITE_URL).toBe(DOMINIO_PRODUCCION)
  })

  it("todas las URLs del sitemap usan el dominio de producción", () => {
    const entradas = sitemap()

    const fueraDeDominio = entradas.filter(
      (e) => !e.url.startsWith(`${DOMINIO_PRODUCCION}/`)
    )

    expect(entradas.length).toBeGreaterThan(0)
    expect(fueraDeDominio).toEqual([])
  })

  it("los hreflang del sitemap usan el dominio de producción", () => {
    const entradas = sitemap()

    const alternates = entradas.flatMap((e) =>
      Object.values(e.alternates?.languages ?? {})
    )

    expect(alternates.length).toBeGreaterThan(0)
    expect(
      alternates.every((u) => String(u).startsWith(`${DOMINIO_PRODUCCION}/`))
    ).toBe(true)
  })

  it("robots.txt declara el sitemap del dominio de producción", () => {
    const { sitemap: url } = robots()

    expect(url).toBe(`${DOMINIO_PRODUCCION}/sitemap.xml`)
  })
})
