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

/** Ink on paper and my violet. */
const LIGHT = {
  ink: "#211c2a", muted: "#645d70", line: "#9d94ac", faint: "#dcd7e3", violet: "#6d3fa6",
  night: "#2b2438", moon: "#f4eee2",
}
const DARK: typeof LIGHT = {
  ink: "#ece7f2", muted: "#bbb4c7", line: "#8b819d", faint: "#2e2938", violet: "#b796e2",
  night: "#1b1724", moon: "#e9e3ee",
}

export type Theme = "light" | "dark" | "auto"
export type Format = { phone: boolean; width: number }
export const DESKTOP: Format = { phone: false, width: 846 }
export const PHONE: Format = { phone: true, width: 350 }

const variables = (palette: typeof LIGHT) => Object.entries(palette).map(([name, value]) => `--${name}:${value}`).join(";")
const classes = Object.keys(LIGHT).map((name) => `.${name}{fill:var(--${name})}.s-${name}{stroke:var(--${name});fill:none}`).join("")

function themeCss(theme: Theme): string {
  if (theme === "light") return `:root{${variables(LIGHT)}}`
  if (theme === "dark") return `:root{${variables(DARK)}}`
  return `:root{${variables(LIGHT)}}@media (prefers-color-scheme:dark){:root{${variables(DARK)}}}`
}

export const n = (value: number) => String(Math.round(value * 100) / 100)
export const escape = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")

export type Picture = { width: number; height: number; css?: string; body: string }

export function document({ width, height, css = "", body }: Picture, theme: Theme, title: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${n(width)}" height="${n(height)}" viewBox="0 0 ${n(width)} ${n(height)}" role="img">
<title>${escape(title)}</title>
<style>${fontFaces.filter(({ used }) => used.test(body)).map(({ css }) => css).join("")}${themeCss(theme)}${classes}text{font-family:a,Georgia,serif;font-weight:500}.b{font-weight:700}.h{font-family:c,Georgia,serif;font-weight:400}${css}@media (prefers-reduced-motion:reduce){*{animation:none!important}}</style>
${body}
</svg>
`
}

export type TextStyle = { size: number; face?: "b" | "h"; color?: keyof typeof LIGHT; anchor?: "middle" | "end" }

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

/** Where the words next to a heading start on a desktop, the same for every section. */
export const COLUMN = 372

/** The heading and the sentence that open a section: side by side on a desktop, stacked on a phone. */
export function intro({ phone, width }: Format, heading: string, sentence: string): Block {
  const title = paragraph(0, 32, phone ? width : COLUMN, heading, { size: 35, face: "h" }, 38)
  const body = { size: 17, color: "muted" } as const
  if (phone) {
    const below = paragraph(0, title.bottom + 28, width, sentence, body, 22)
    return { svg: title.svg + below.svg, bottom: below.bottom }
  }
  const beside = paragraph(COLUMN, 25, width - COLUMN, sentence, body, 22)
  return { svg: title.svg + beside.svg, bottom: Math.max(title.bottom, beside.bottom) }
}

export const thousands = (value: number) => value.toLocaleString("en-US")
export const plural = (value: number, noun: string) => `${thousands(value)} ${noun}${value === 1 ? "" : "s"}`
