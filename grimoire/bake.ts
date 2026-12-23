import { execFileSync } from "node:child_process"
import { mkdirSync } from "node:fs"
import { join } from "node:path"
import { DRAGONS } from "./config.ts"
import { irisOf, scalesOf } from "./src/dragons.ts"
import { faceOf } from "./src/moon.ts"

// Only needed after changing the scales or the irises in src/dragons.ts or the face of the moon in src/moon.ts. It wants rsvg-convert (librsvg) and magick (ImageMagick).
const scales = join(import.meta.dirname, "scales")
mkdirSync(scales, { recursive: true })
const bitmap = (name: string, svg: string, width: number) => {
  const png = execFileSync("rsvg-convert", ["--width", String(width)], { input: svg, maxBuffer: 2 ** 26 })
  execFileSync("magick", ["png:-", "-quality", "82", join(scales, `${name}.webp`)], { input: png })
}
for (const { id } of DRAGONS) {
  bitmap(id, scalesOf(id), 930)
  bitmap(`${id}-iris`, irisOf(id), 336)
}
bitmap("moon", faceOf(), 420)
