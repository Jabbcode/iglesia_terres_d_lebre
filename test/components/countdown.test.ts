import { createElement } from "react"
import { renderToString } from "react-dom/server"
import { afterEach, describe, expect, it, vi } from "vitest"

import { Countdown } from "@/components/sections/countdown"

const OBJETIVO = "2026-12-13T10:30:00.000Z"

function renderEn(fecha: Date): string {
  vi.setSystemTime(fecha)

  return renderToString(createElement(Countdown, { targetDate: OBJETIVO }))
}

describe("Countdown (hidratación)", () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it("el primer render no depende de la hora, para coincidir con el HTML prerenderizado", () => {
    vi.useFakeTimers()

    const alPrerenderizar = renderEn(new Date("2026-12-04T08:00:00.000Z"))
    const alHidratar = renderEn(new Date("2026-12-05T03:41:00.000Z"))

    expect(alHidratar).toBe(alPrerenderizar)
  })
})
