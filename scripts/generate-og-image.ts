import path from "node:path"

import { run } from "./og-image"

const root = process.cwd()

run({
  photo: path.join(root, "public/hero/hero_bg.png"),
  logo: path.join(root, "public/logo_white.png"),
  output: path.join(root, "public/og-image.jpg"),
}).then((code) => {
  process.exitCode = code
})
