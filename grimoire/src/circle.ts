import { DRAGONS, GROUPS, LOGIN, type Project } from "../config.ts"
import { CAT_CSS, walkingCat } from "./cat.ts"
import { eyeColor } from "./dragons.ts"
import { RUNE_CSS, rune } from "./icons.ts"
import { lastYear, type Metrics, starStep, total } from "./metrics.ts"
import { MOON_DEFS, moon, moonOf } from "./moon.ts"
import { type Format, measure, n, paragraph, type Picture, text, thousands, wrap } from "./svg.ts"
import { COLUMNS, cut, type Target, type Tile } from "./tiles.ts"

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
const WORDS = "I'm Bianca. I build small things for my friends, bigger ones for my student association, and too many of both after midnight."

type Spell = Project & { tint?: string }
const MACHINES = { name: "Dragons", ring: 1, projects: DRAGONS.map(({ id, repo }): Spell => ({ name: repo.split("/")[1], icon: "eye", tint: eyeColor(id) })) }
const CIRCLE: { name: string; ring: number; projects: Spell[] }[] = [MACHINES, ...GROUPS]
const plain = (name: string) => name.replace(/\.$/, "")

/** What the private projects and everything that is not a project open. */
export const ELSEWHERE = `https://github.com/${LOGIN}?tab=repositories`

/** Around the moon, between the rays: how far out each ring is and where it starts, in turns from the top. */
export const RINGS = [
  { ring: 1, orbit: 118, start: 0 },
  { ring: 2, orbit: 205, start: 1 / 16 },
  { ring: 3, orbit: 312, start: 0 },
]

/** The circle is always laid out in these units, and is as wide as the page. */
const RIM = 421
const HALF = 427
const BAND = RIM - 24
const CELL = (HALF * 2) / COLUMNS
/** The rows with something to click. The strips above and below them are two pictures as wide as the page. */
const FIRST = 9
const LAST = COLUMNS - FIRST

const facts = (metrics: Metrics): [string, string][] => [
  // The whole calendar, a few days more than a year, because that is the total GitHub shows on the profile.
  [thousands(total(Object.values(metrics.days))), "contributions in a year"],
]

export const describeCircle = (metrics: Metrics) =>
  `Maga Bianca. ${WORDS} ${facts(metrics).map((fact) => fact.join(" ")).join(", ")}. A magic circle with my projects in it, a dial of my year around them, tonight's moon in the middle and a cat walking on top of it: `
  + `${CIRCLE.flatMap((group) => group.projects).map((project) => plain(project.name)).join(", ")}.`

const polar = (turn: number, radius: number) => [Math.cos((turn - 0.25) * Math.PI * 2) * radius, Math.sin((turn - 0.25) * Math.PI * 2) * radius]
const point = (turn: number, radius: number) => polar(turn, radius).map(n).join(" ")
const ring = (radius: number, style: string, stroke: number) => `<circle class="${style}" r="${n(radius)}" stroke-width="${stroke}"/>`

type Box = { left: number; top: number; right: number; bottom: number }
const around = (x: number, y: number, radius: number): Box => ({ left: x - radius, top: y - radius, right: x + radius, bottom: y + radius })
const meet = (a: Box, b: Box) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom

const NAME = { size: 17.5, face: "h", anchor: "middle" } as const
const LEADING = 17.5

type Spot = { project: Spell; back: boolean; x: number; y: number; radius: number; lines: string[]; label?: Box }

/** Where every rune goes. On a phone the names would be too small to read, so the runes are larger and have none. */
export function spots(phone: boolean): Spot[][] {
  return RINGS.map(({ ring, orbit, start }) => {
    const projects = CIRCLE.filter((group) => group.ring === ring).flatMap((group) => group.projects)
    const back = ring === 2
    return projects.map((project, i) => {
      const [x, middle] = polar(start + i / projects.length, orbit)
      if (phone) return { project, back, x, y: middle, radius: 37, lines: [] }
      const lines = wrap(project.name, 104, NAME)
      const y = middle - (lines.length * LEADING) / 2
      const wide = Math.max(...lines.map((line) => measure(line, NAME))) / 2 + 6
      return { project, back, x, y, radius: 27, lines, label: { left: x - wide, top: y + 27, right: x + wide, bottom: y + 27 + lines.length * LEADING + 8 } }
    })
  })
}

/** The pieces with a link, in hundredths of the width. They only change when the projects do. */
const cuts = cutCircle()
export const tiles = (): Tile[] => cuts

function cutCircle(): Tile[] {
  const inside = (box: Box, x: number, y: number) => x > box.left && x < box.right && y > box.top && y < box.bottom
  const targets = [false, true].flatMap((phone) => spots(phone).flat()).flatMap(({ project, x, y, radius, label }): Target[] => {
    const covers = (test: (x: number, y: number) => boolean) => (column: number, row: number) => test(column * CELL - HALF, row * CELL - HALF)
    const href = project.href ?? ELSEWHERE
    return [
      { href, weight: 1, covers: covers((a, b) => Math.hypot(a - x, b - y) < radius) },
      ...(label ? [{ href, weight: 0.7, covers: covers((a, b) => inside(label, a, b)) }] : []),
    ]
  })
  const moon: Target = { href: ELSEWHERE, weight: 0.5, covers: (column, row) => Math.hypot(column * CELL - HALF, row * CELL - HALF) < 50 }
  return cut([...targets, moon], FIRST, LAST)
}

/** The names behind a link, for who cannot see the picture. */
export const labelOf = (href: string) => {
  const project = GROUPS.flatMap((group) => group.projects).find((entry) => entry.href === href)
  return project ? plain(project.name) : "All my repositories"
}

/** What can be seen of the circle through a window, so that a piece does not carry the whole drawing. */
function circle(metrics: Metrics, phone: boolean, window: Box): string {
  // The year goes clockwise around the rim and today is at the top.
  const year = lastYear(metrics)
  const most = Math.max(1, ...year.map((day) => day.count))
  const near = (turn: number) => meet(window, around(...(polar(turn, RIM - 34) as [number, number]), 38))
  const rays = year.flatMap(({ count }, i) => (count && near(i / 365) ? [`M${point(i / 365, BAND)}L${point(i / 365, BAND - 4 - 40 * Math.sqrt(count / most))}`] : [])).join("")
  const starts = year.flatMap(({ day }, i) => (day.endsWith("-01") && near(i / 365) ? [`M${point(i / 365, RIM)}L${point(i / 365, BAND)}`] : [])).join("")
  const months = phone ? "" : year.flatMap(({ day }, i) => {
    const [x, y] = polar(i / 365, RIM - 12)
    if (!day.endsWith("-15") || !meet(window, around(x, y, 18))) return []
    const turn = (i / 365) * 360
    // Labels on the lower half are flipped so nobody has to read upside down.
    const flip = turn > 90 && turn < 270
    return [`<g transform="translate(${n(x)} ${n(y)}) rotate(${n(flip ? turn + 180 : turn)})">${text(0, 5, MONTHS[Number(day.slice(5, 7)) - 1], { size: 14.5, color: "muted", anchor: "middle" })}</g>`]
  }).join("")

  const rings = spots(phone)
  const visible = rings.flat().filter(({ x, y, radius, label }) => meet(window, around(x, y, radius + 6)) || (label && meet(window, label)))
  const stars = rings.map((all) => {
    const step = starStep(all.length)
    return `<path class="s-line" stroke-width="${phone ? 1.4 : 0.8}" stroke-linejoin="round" d="M${all.map((_, i) => all[(i * step) % all.length]).map(({ x, y, lines }) => `${n(x)} ${n(y + (lines.length * LEADING) / 2)}`).join("L")}Z"/>`
  }).join("")
  // The lines stop before a rune and its name.
  const holes = visible.map(({ x, y, radius, label }) => `<circle cx="${n(x)}" cy="${n(y)}" r="${radius + 4}"/>`
    + (label ? `<rect x="${n(label.left)}" y="${n(label.top)}" width="${n(label.right - label.left)}" height="${n(label.bottom - label.top)}" rx="6"/>` : "")).join("")
  const drawn = visible.map(({ project, back, x, y, radius, lines }) => rune(x, y, radius, project.icon, project.tint, back)
    + lines.map((line, i) => text(x, y + radius + LEADING + i * LEADING, line, NAME)).join("")).join("")

  return ring(RIM, "s-ink", phone ? 2.4 : 1.4) + ring(BAND, "s-line", 0.8)
    + `<path class="s-line" stroke-width="1" d="${starts}"/><path class="s-violet" stroke-width="${phone ? 2.4 : 1.8}" stroke-linecap="round" d="${rays}"/>${months}`
    + `<mask id="gaps" maskUnits="userSpaceOnUse" x="-430" y="-430" width="860" height="860"><rect x="-430" y="-430" width="860" height="860" fill="#fff"/>${holes}</mask>`
    + `<g mask="url(#gaps)">${RINGS.map(({ orbit }) => ring(orbit, "s-line", 0.8)).join("")}${stars}</g>`
    + (meet(window, around(0, 0, 64)) ? MOON_DEFS + moon(0, 0, 51, moonOf(metrics.today), "tonight") : "") + drawn
}

export function drawTile(metrics: Metrics, { phone, width }: Format, tile: Tile): Picture {
  const [left, top] = [tile.x * CELL - HALF, tile.y * CELL - HALF]
  const scale = width / (HALF * 2)
  const window = { left, top, right: left + tile.width * CELL, bottom: top + tile.height * CELL }
  return {
    width: (width * tile.width) / COLUMNS, height: (width * tile.height) / COLUMNS,
    css: RUNE_CSS, body: `<g transform="scale(${scale}) translate(${-left} ${-top})">${circle(metrics, phone, window)}</g>`,
  }
}

/** My name, the top of the circle and the cat, who stays here because it could not walk from one picture to another. */
export function drawTop(metrics: Metrics, { phone, width }: Format): Picture {
  const title = text(phone ? -2 : -4, phone ? 48 : 84, "Maga Bianca", { size: phone ? 62 : 104, face: "h" })
  const words = paragraph(0, phone ? 86 : 132, phone ? width : 500, WORDS, { size: 18, color: "muted" }, 24)
  const numbers = facts(metrics).map(([value, label], i) => {
    const x = phone ? i * 178 : 556
    const y = phone ? words.bottom + 50 : 142 + i * 48
    return text(x, y, value, { size: 38, face: "h" }) + (phone ? text(x, y + 22, label, { size: 15, color: "muted" }) : text(x + 100, y - 3, label, { size: 17, color: "muted" }))
  }).join("")

  const scale = width / (HALF * 2)
  const height = FIRST * CELL
  const start = words.bottom + (phone ? 108 : 72)
  const window = { left: -HALF, top: -HALF, right: HALF, bottom: height - HALF }
  const body = title + words.svg + numbers + `<g transform="translate(${width / 2} ${start + HALF * scale}) scale(${scale})">${circle(metrics, phone, window)}`
    + `<g class="walk"><g class="turn">${walkingCat(0, -RIM, phone ? 0.95 : 0.62)}</g></g></g>`
  const css = `${CAT_CSS}${RUNE_CSS}.walk{transform:rotate(-20deg);animation:walk 50s linear infinite}.turn{animation:turn 50s step-end infinite}`
    + `@keyframes walk{0%,100%{transform:rotate(-29deg)}49%,50%{transform:rotate(29deg)}99%{transform:rotate(-29deg)}}@keyframes turn{0%,99.500%{transform:scaleX(1)}49.500%{transform:scaleX(-1)}}`
  return { width, height: start + height * scale, css, body }
}

/** The bottom of the circle and, on a phone, the names that did not fit inside it. */
export function drawBottom(metrics: Metrics, { phone, width }: Format): Picture {
  const scale = width / (HALF * 2)
  const top = LAST * CELL - HALF
  const body = `<g transform="translate(${width / 2} ${-top * scale}) scale(${scale})">${circle(metrics, phone, { left: -HALF, top, right: HALF, bottom: HALF })}</g>`
  let bottom = (HALF - top) * scale
  if (!phone) return { width, height: bottom, css: RUNE_CSS, body }
  const names = CIRCLE.map((group) => {
    const title = text(0, bottom + 36, group.name, { size: 23, face: "h" })
    const list = paragraph(0, bottom + 59, width, group.projects.map((project) => plain(project.name)).join(" · "), { size: 16.5, color: "muted" }, 21)
    bottom = list.bottom + 4
    return title + list.svg
  }).join("")
  return { width, height: bottom + 4, css: RUNE_CSS, body: body + names }
}
