import { existsSync } from "node:fs"
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises"
import { tmpdir } from "node:os"
import path from "node:path"

import sharp from "sharp"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { contrastRatio, relativeLuminance, run } from "../../scripts/og-image"

const BYTES_SEMBRADOS = Buffer.from("imagen-previa")

let dir: string
let paths: { photo: string; logo: string; output: string }

async function crearFoto(
  file: string,
  width: number,
  height: number,
  color: string
) {
  await sharp({ create: { width, height, channels: 3, background: color } })
    .png()
    .toFile(file)
}

async function crearLogo(file: string) {
  await sharp({
    create: {
      width: 400,
      height: 400,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .composite([
      {
        input: {
          create: {
            width: 100,
            height: 100,
            channels: 4,
            background: "#ffffff",
          },
        },
        left: 150,
        top: 150,
      },
    ])
    .png()
    .toFile(file)
}

beforeEach(async () => {
  dir = await mkdtemp(path.join(tmpdir(), "og-image-"))
  paths = {
    photo: path.join(dir, "foto.png"),
    logo: path.join(dir, "logo.png"),
    output: path.join(dir, "og-image.jpg"),
  }
  await crearFoto(paths.photo, 1600, 1000, "#203040")
  await crearLogo(paths.logo)
  await writeFile(paths.output, BYTES_SEMBRADOS)
  vi.spyOn(process.stdout, "write").mockImplementation(() => true)
  vi.spyOn(process.stderr, "write").mockImplementation(() => true)
})

afterEach(async () => {
  vi.restoreAllMocks()
  await rm(dir, { recursive: true, force: true })
})

function stderr(): string {
  return vi
    .mocked(process.stderr.write)
    .mock.calls.map((call) => String(call[0]))
    .join("")
}

async function expectSalidaIntacta() {
  expect(await readFile(paths.output)).toEqual(BYTES_SEMBRADOS)
  expect(existsSync(`${paths.output}.tmp`)).toBe(false)
}

describe("contraste WCAG", () => {
  it("blanco sobre negro da 21:1", () => {
    const ratio = contrastRatio(
      relativeLuminance([255, 255, 255]),
      relativeLuminance([0, 0, 0])
    )

    expect(ratio).toBeCloseTo(21, 5)
  })

  it("blanco sobre blanco da 1:1", () => {
    const blanco = relativeLuminance([255, 255, 255])

    expect(contrastRatio(blanco, blanco)).toBeCloseTo(1, 5)
  })
})

describe("run (generación de og-image.jpg)", () => {
  it("genera un JPEG 1200x630 sin EXIF y de 150.000 bytes como máximo", async () => {
    const code = await run(paths)

    const buffer = await readFile(paths.output)
    const meta = await sharp(buffer).metadata()
    expect(code).toBe(0)
    expect(meta.format).toBe("jpeg")
    expect([meta.width, meta.height]).toEqual([1200, 630])
    expect(meta.exif).toBeUndefined()
    expect(buffer.length).toBeLessThanOrEqual(150_000)
    expect(existsSync(`${paths.output}.tmp`)).toBe(false)
  })

  it("devuelve 1 y nombra la foto si falta, dejando la salida intacta", async () => {
    await rm(paths.photo)

    const code = await run(paths)

    expect(code).toBe(1)
    expect(stderr()).toContain(paths.photo)
    await expectSalidaIntacta()
  })

  it("devuelve 1 y nombra el logo si falta, dejando la salida intacta", async () => {
    await rm(paths.logo)

    const code = await run(paths)

    expect(code).toBe(1)
    expect(stderr()).toContain(paths.logo)
    await expectSalidaIntacta()
  })

  it("devuelve 1 con las dimensiones si la foto mide menos de 1200 px de ancho", async () => {
    await crearFoto(paths.photo, 800, 600, "#203040")

    const code = await run(paths)

    expect(code).toBe(1)
    expect(stderr()).toContain("800x600")
    await expectSalidaIntacta()
  })

  it("devuelve 1 si tras escalar a 1200 px de ancho no quedan 630 px de alto", async () => {
    await crearFoto(paths.photo, 1200, 500, "#203040")

    const code = await run(paths)

    expect(code).toBe(1)
    expect(stderr()).toContain("1200x500")
    await expectSalidaIntacta()
  })

  it("devuelve 1 con el contraste medido si el fondo es demasiado claro", async () => {
    await crearFoto(paths.photo, 1600, 1000, "#ffffff")

    const code = await run(paths)

    expect(code).toBe(1)
    expect(stderr()).toMatch(/Contraste insuficiente.*\d\.\d{2}:1/)
    await expectSalidaIntacta()
  })

  it("mide el contraste solo bajo el texto, no en toda la imagen", async () => {
    const claraArriba = await sharp({
      create: { width: 1600, height: 1000, channels: 3, background: "#ffffff" },
    })
      .composite([
        {
          input: {
            create: {
              width: 1600,
              height: 600,
              channels: 3,
              background: "#000000",
            },
          },
          left: 0,
          top: 400,
        },
      ])
      .png()
      .toBuffer()
    await writeFile(paths.photo, claraArriba)

    const code = await run(paths)

    expect(code).toBe(0)
  })

  it("devuelve 1 con el mensaje de sharp si la foto está corrupta", async () => {
    await writeFile(paths.photo, "esto no es una imagen")

    const code = await run(paths)

    expect(code).toBe(1)
    expect(stderr()).toContain("Error generando la imagen")
    await expectSalidaIntacta()
  })
})
