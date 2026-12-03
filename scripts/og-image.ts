import { existsSync } from "node:fs"
import { rename, unlink, writeFile } from "node:fs/promises"

import sharp from "sharp"

import { OG_IMAGE } from "../src/lib/constants/seo"

export const JPEG_QUALITY = 80
export const MAX_BYTES = 150_000
export const MIN_CONTRAST = 4.5
export const OVERLAY_ALPHA = 0.5
export const CHURCH_NAME = "Iglesia Bíblica Terres de l'Ebre"

const LOGO_WIDTH = 220
const LOGO_TOP = 160
const TEXT_TOP = 420
const TEXT_FONT = "Arial Bold 56"
const SRGB_MAX = 255
const SRGB_LINEAR_THRESHOLD = 0.04045
const LUMINANCE_OFFSET = 0.05

export type Rgb = readonly [number, number, number]

export function relativeLuminance([r, g, b]: Rgb): number {
  const [lr, lg, lb] = [r, g, b].map((channel) => {
    const c = channel / SRGB_MAX
    return c <= SRGB_LINEAR_THRESHOLD ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })

  return 0.2126 * lr + 0.7152 * lg + 0.0722 * lb
}

export function contrastRatio(l1: number, l2: number): number {
  const [light, dark] = l1 >= l2 ? [l1, l2] : [l2, l1]

  return (light + LUMINANCE_OFFSET) / (dark + LUMINANCE_OFFSET)
}

export interface OgImagePaths {
  photo: string
  logo: string
  output: string
}

export interface OgImageResult {
  bytes: number
  contrast: number
}

function assertExists(file: string): void {
  if (!existsSync(file)) throw new Error(`No existe el archivo: ${file}`)
}

async function buildBackground(photo: string): Promise<Buffer> {
  const { width = 0, height = 0 } = await sharp(photo).metadata()
  const scaledHeight = Math.round((height * OG_IMAGE.width) / width)

  if (width < OG_IMAGE.width || scaledHeight < OG_IMAGE.height) {
    throw new Error(
      `La foto ${photo} mide ${width}x${height}: se necesitan al menos ${OG_IMAGE.width} px de ancho y ${OG_IMAGE.height} px de alto al escalar`
    )
  }

  return sharp(photo)
    .resize({ width: OG_IMAGE.width })
    .extract({
      left: 0,
      top: Math.floor((scaledHeight - OG_IMAGE.height) / 2),
      width: OG_IMAGE.width,
      height: OG_IMAGE.height,
    })
    .composite([
      {
        input: {
          create: {
            width: OG_IMAGE.width,
            height: OG_IMAGE.height,
            channels: 4,
            background: { r: 0, g: 0, b: 0, alpha: OVERLAY_ALPHA },
          },
        },
      },
    ])
    .png()
    .toBuffer()
}

async function measureContrast(
  background: Buffer,
  region: { left: number; top: number; width: number; height: number }
): Promise<number> {
  const patch = await sharp(background).extract(region).png().toBuffer()
  const { channels } = await sharp(patch).stats()
  const mean: Rgb = [channels[0].mean, channels[1].mean, channels[2].mean]

  return contrastRatio(
    relativeLuminance([SRGB_MAX, SRGB_MAX, SRGB_MAX]),
    relativeLuminance(mean)
  )
}

export async function generateOgImage({
  photo,
  logo,
  output,
}: OgImagePaths): Promise<OgImageResult> {
  assertExists(photo)
  assertExists(logo)

  const background = await buildBackground(photo)
  const logoImage = await sharp(logo)
    .trim()
    .resize({ width: LOGO_WIDTH })
    .png()
    .toBuffer()
  const text = await sharp({
    text: {
      text: `<span foreground="white">${CHURCH_NAME.replace(/'/g, "&#39;")}</span>`,
      font: TEXT_FONT,
      rgba: true,
      dpi: 72,
    },
  })
    .png()
    .toBuffer()
  const { width: textWidth = 0, height: textHeight = 0 } =
    await sharp(text).metadata()
  const textLeft = Math.round((OG_IMAGE.width - textWidth) / 2)

  const contrast = await measureContrast(background, {
    left: textLeft,
    top: TEXT_TOP,
    width: textWidth,
    height: textHeight,
  })
  if (contrast < MIN_CONTRAST) {
    throw new Error(
      `Contraste insuficiente bajo el texto: ${contrast.toFixed(2)}:1 (mínimo ${MIN_CONTRAST}:1)`
    )
  }

  const buffer = await sharp(background)
    .composite([
      {
        input: logoImage,
        left: Math.round((OG_IMAGE.width - LOGO_WIDTH) / 2),
        top: LOGO_TOP,
      },
      { input: text, left: textLeft, top: TEXT_TOP },
    ])
    .jpeg({ quality: JPEG_QUALITY, mozjpeg: true })
    .toBuffer()

  const meta = await sharp(buffer).metadata()
  if (
    meta.width !== OG_IMAGE.width ||
    meta.height !== OG_IMAGE.height ||
    meta.exif
  ) {
    throw new Error(
      "La imagen generada no mide 1200x630 o contiene metadatos EXIF"
    )
  }
  if (buffer.length > MAX_BYTES) {
    throw new Error(
      `La imagen pesa ${buffer.length} bytes (máximo ${MAX_BYTES})`
    )
  }

  const tmp = `${output}.tmp`
  try {
    await writeFile(tmp, buffer)
    await rename(tmp, output)
  } catch (error) {
    await unlink(tmp).catch(() => undefined)
    throw error
  }

  return { bytes: buffer.length, contrast }
}

export async function run(paths: OgImagePaths): Promise<number> {
  try {
    const { bytes, contrast } = await generateOgImage(paths)
    process.stdout.write(
      `${paths.output}: ${bytes} bytes, contraste ${contrast.toFixed(2)}:1\n`
    )

    return 0
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    process.stderr.write(`Error generando la imagen: ${message}\n`)

    return 1
  }
}
