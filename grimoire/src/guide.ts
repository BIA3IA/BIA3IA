import { BLACK_CAT_CSS, CAT_CSS, EMBER, POSES } from "./cat.ts"
import { CELL, CIRCLE, circle, drawRune, FIRST, HALF, LAST, lit, spots, stars, tiles, under } from "./circle.ts"
import { RUNE_CSS } from "./icons.ts"
import type { Mood } from "./metrics.ts"
import { document, n, type Picture, text } from "./svg.ts"
import { COLUMNS } from "./tiles.ts"

/** The pictures of grimoire/README.md. They use the real drawings but no counts, so they only change with the code. */
const WIDTH = 846
const LABEL = { size: 25, face: "h", anchor: "middle" } as const

/** Equal places in a row, each with a drawing around (0, 0) and a name under it. */
function row(places: { name: string; color?: "ink" | "muted" | "poli" | "hackathon" | "tommi" | "violet"; svg: string }[], middle: number, height: number): string {
  return places.map(({ name, color, svg }, i) => {
    const x = (WIDTH * (i + 0.5)) / places.length
    return `<g transform="translate(${n(x)} ${middle})">${svg}</g>${text(x, height - 10, name, { ...LABEL, color })}`
  }).join("")
}

/** The circle taken apart where it is cut. */
function cuts(): Picture {
  const strip = { x: 0, width: COLUMNS, href: "" }
  const pieces = [{ ...strip, y: 0, height: FIRST }, ...tiles(), { ...strip, y: LAST, height: COLUMNS - LAST }]
  const rows = [...Map.groupBy(pieces, (piece) => piece.y).values()]
  const [gap, scale] = [9, 0.72]
  const height = HALF * 2 * scale + gap * (rows.length - 1)
  const whole = { left: -HALF, top: -HALF, right: HALF, bottom: HALF }
  const body = `<defs><g id="whole">${circle({ today: "2026-12-24", days: {}, sealed: {}, touched: {}, guild: [] }, false, whole)}</g></defs>`
    + rows.map((pieces, down) => pieces.map(({ x, y, width, height }, i) => {
      const at = WIDTH / 2 + (x * CELL - HALF) * scale + (i - (pieces.length - 1) / 2) * gap
      const [wide, tall] = [width * CELL, height * CELL]
      return `<svg x="${n(at)}" y="${n(y * CELL * scale + down * gap)}" width="${n(wide * scale)}" height="${n(tall * scale)}" viewBox="${n(x * CELL - HALF)} ${n(y * CELL - HALF)} ${n(wide)} ${n(tall)}">`
        + `<rect class="s-line" x="${n(x * CELL - HALF)}" y="${n(y * CELL - HALF)}" width="${n(wide)}" height="${n(tall)}" stroke-width="1.6"/><use href="#whole"/></svg>`
    }).join("")).join("")
  return { width: WIDTH, height, css: `${RUNE_CSS}.flash{opacity:0}*{animation:none!important}`, body }
}

/** Every star on its own, with its runes. */
function families(): Picture {
  const all = spots(true).flat()
  const places = [...new Set(all.map(({ project }) => project.family))].map((family) => {
    const mine = all.filter(({ project }) => project.family === family)
    // Every star as large as its place, and a rune alone in the middle of it.
    const alone = mine.length === 1
    const scale = alone ? 0.8 : 76 / (Math.hypot(mine[0].x, mine[0].y) + mine[0].radius)
    const drawn = mine.map((spot) => drawRune(spot, "calm", 0)).join("")
    return {
      name: family === "violet" ? "Only mine" : CIRCLE.find((group) => group.family === family)!.name,
      color: family === "dragon" ? "ink" as const : family,
      svg: `<g transform="scale(${n(scale)})${alone ? ` translate(${n(-mine[0].x)} ${n(-mine[0].y)})` : ""}">${stars(mine, true, under(mine))}${drawn}</g>`,
    }
  })
  return { width: WIDTH, height: 210, css: `${RUNE_CSS}.flash{opacity:0}`, body: row(places, 84, 210) }
}

function moods(): Picture {
  const example = spots(true).flat().find(({ project }) => project.family === "violet")!
  const places = (["awake", "calm", "asleep"] as Mood[]).map((mood) => ({
    name: mood[0].toUpperCase() + mood.slice(1), color: mood === "asleep" ? "muted" as const : "ink" as const,
    svg: `<g transform="scale(1.350)">${drawRune({ ...example, x: 0, y: 0 }, mood, 0)}</g>`,
  }))
  return { width: WIDTH, height: 200, css: `${RUNE_CSS}.flash{opacity:0}`, body: `<defs>${lit("violet")}</defs>${row(places, 80, 200)}` }
}

function cat(): Picture {
  const pose = (name: string, drawing: string, look = "") => ({ name, svg: `<g class="${look}"><g class="cat" transform="scale(1.350) translate(-58 -73.500)">${drawing}</g></g>` })
  const places = [pose("Walks", POSES.walks), pose("Sits", POSES.sits), pose("Washes", POSES.washes, "washes"), pose("Naps", POSES.naps), pose("Halloween", POSES.walks, "halloween")]
  const css = `${CAT_CSS}${BLACK_CAT_CSS.replaceAll(".cat", ".halloween .cat")}.bath,.bow{animation:none}.washes .bath{opacity:1}.washes .bow{transform:rotate(13deg)}`
  return { width: WIDTH, height: 165, css, body: EMBER + row(places, 115, 165) }
}

export function guide(): Map<string, string> {
  const pictures = { cuts: cuts(), families: families(), moods: moods(), cat: cat() }
  return new Map(Object.entries(pictures).flatMap(([name, picture]) =>
    (["light", "dark"] as const).map((theme) => [`guide-${name}-${theme}.svg`, document(picture, theme, `The grimoire, ${name}`)] as [string, string])))
}
