import { readFileSync } from "node:fs"
import { join } from "node:path"

const fonts = join(import.meta.dirname, "..", "fonts")
const FACES = ["caslon-400", "alegreya-500", "alegreya-700"] as const
type Face = (typeof FACES)[number]
const widths: Record<Face, Record<string, number>> = JSON.parse(readFileSync(join(fonts, "widths.json"), "utf8"))
const glyphs: Record<Face, Record<string, string>> = JSON.parse(readFileSync(join(fonts, "glyphs.json"), "utf8"))
const fontFaces = FACES.map((face) => {
  const [family, weight] = face.split("-")
  const file = readFileSync(join(fonts, `${face}.woff2`)).toString("base64")
  const used = { "caslon-400": /<text[^>]* class="h /, "alegreya-700": /<text[^>]* class="b /, "alegreya-500": /<text[^>]* class="(?![hb] )/ }[face]
  return { used, css: `@font-face{font-display:swap;font-family:${family[0]};font-weight:${weight};src:url(data:font/woff2;base64,${file}) format("woff2")}` }
})

/** What is written in the night. The scroll changes these to write on paper. */
const COLORS = { ink: "#ece7f2", muted: "#bbb4c7", violet: "#b796e2" }

export type Format = { phone: boolean; width: number }
export const DESKTOP: Format = { phone: false, width: 846 }
export const PHONE: Format = { phone: true, width: 350 }

const colors = `:root{${Object.entries(COLORS).map(([name, value]) => `--${name}:${value}`).join(";")}}${Object.keys(COLORS).map((name) => `.${name}{fill:var(--${name})}`).join("")}.s-ink{stroke:var(--ink);fill:none}`

export const n = (value: number) => String(Math.round(value * 100) / 100)
export const escape = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")

export type Picture = { width: number; height: number; css?: string; body: string }

export function document({ width, height, css = "", body }: Picture, title: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${n(width)}" height="${n(height)}" viewBox="0 0 ${n(width)} ${n(height)}" role="img">
<title>${escape(title)}</title>
<style>${fontFaces.filter(({ used }) => used.test(body)).map(({ css }) => css).join("")}${colors}text{font-family:a,Georgia,serif;font-weight:500}.b{font-weight:700}.h{font-family:c,Georgia,serif;font-weight:400}${css}@media (prefers-reduced-motion:reduce){*{animation:none!important}}</style>
${body}
</svg>
`
}

export type TextStyle = { size: number; face?: "b" | "h"; color?: keyof typeof COLORS; anchor?: "middle" | "end" }

const faceOf = (face: TextStyle["face"]): Face => (face === "h" ? "caslon-400" : face === "b" ? "alegreya-700" : "alegreya-500")

export function measure(text: string, { size, face }: Omit<TextStyle, "color">): number {
  const table = widths[faceOf(face)]
  return [...text].reduce((sum, char) => sum + (table[char] ?? 0.55), 0) * size
}

export function text(x: number, y: number, content: string, { size, face, color = "ink", anchor }: TextStyle): string {
  return `<text x="${n(x)}" y="${n(y)}" class="${face ? `${face} ` : ""}${color}" font-size="${size}"${anchor ? ` text-anchor="${anchor}"` : ""}>${escape(content)}</text>`
}

/** A centred line drawn as shapes, in the colour of whatever holds it: the small pictures are many, and a font in each would weigh more than all the rest. */
export function outline(x: number, y: number, content: string, style: Pick<TextStyle, "size" | "face">): string {
  const face = faceOf(style.face)
  let at = 0
  const letters = [...content].map((char) => {
    const letter = glyphs[face][char] ? `<path transform="translate(${n(at)})" d="${glyphs[face][char]}"/>` : ""
    at += measure(char, { ...style, size: 1000 })
    return letter
  }).join("")
  return `<g fill="currentColor" transform="translate(${n(x - (at * style.size) / 2000)} ${n(y)}) scale(${(style.size / 1000).toFixed(5)})">${letters}</g>`
}

export function wrap(content: string, width: number, style: TextStyle): string[] {
  const lines: string[] = []
  for (const word of content.split(" ")) {
    const longer = `${lines.at(-1)} ${word}`
    // A little slack, for browsers that round glyph widths.
    if (lines.length > 0 && measure(longer, style) <= width * 0.97) lines[lines.length - 1] = longer
    else lines.push(word)
  }
  return lines
}

export type Block = { svg: string; bottom: number }

/** Wrapped text. `y` is the first baseline, `bottom` the last one. */
export function paragraph(x: number, y: number, width: number, content: string, style: TextStyle, leading: number): Block {
  const lines = wrap(content, width, style)
  return { svg: lines.map((line, i) => text(x, y + i * leading, line, style)).join(""), bottom: y + (lines.length - 1) * leading }
}

export const thousands = (value: number) => value.toLocaleString("en-US")
export const plural = (value: number, noun: string) => `${thousands(value)} ${noun}${value === 1 ? "" : "s"}`
