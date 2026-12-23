import { execFileSync } from "node:child_process"
import { mkdirSync } from "node:fs"
import { join } from "node:path"
import { DRAGONS } from "./config.ts"
import { scalesOf } from "./src/dragons.ts"

// Only needed after changing the scales in src/dragons.ts. It wants rsvg-convert (librsvg) and magick (ImageMagick).
const scales = join(import.meta.dirname, "scales")
mkdirSync(scales, { recursive: true })
for (const { id } of DRAGONS) {
  const png = execFileSync("rsvg-convert", ["--width", "822"], { input: scalesOf(id), maxBuffer: 2 ** 26 })
  execFileSync("magick", ["png:-", "-quality", "82", join(scales, `${id}.webp`)], { input: png })
}
