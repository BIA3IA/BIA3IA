import { DRAGONS, GROUPS, LOGIN, type Project } from "../config.ts"
import { BLACK_CAT_CSS, CAT_CSS, EMBER, livingCat } from "./cat.ts"
import { eyeColor } from "./dragons.ts"
import { RUNE_CSS, rune } from "./icons.ts"
import { lastYear, type Metrics, moodOf, starStep, total } from "./metrics.ts"
import { MOON_DEFS, moon, moonOf } from "./moon.ts"
import { COLUMN, type Format, measure, n, paragraph, type Picture, text, thousands, wrap } from "./svg.ts"
import { COLUMNS, cut, type Target, type Tile } from "./tiles.ts"

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
const WORDS = "I build small things for my friends, bigger ones for my student association, and too many of both after midnight."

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

/** The whole calendar, a few days more than a year, because that is the total GitHub shows on the profile. */
const contributionsIn = (metrics: Metrics) => [thousands(total(Object.values(metrics.days))), "contributions in a year"]
const isHalloween = (day: string) => day.endsWith("-10-31")

export const describeCircle = (metrics: Metrics) =>
  `${WORDS} ${contributionsIn(metrics).join(" ")}. A magic circle with my projects in it, a dial of my year around them, tonight's moon in the middle and a cat walking on top of it: `
  + `${CIRCLE.flatMap((group) => group.projects).map((project) => plain(project.name)).join(", ")}.`

const polar = (turn: number, radius: number) => [Math.cos((turn - 0.25) * Math.PI * 2) * radius, Math.sin((turn - 0.25) * Math.PI * 2) * radius]
const point = (turn: number, radius: number) => polar(turn, radius).map(n).join(" ")
/** Drawn clockwise from the top, which is today. */
const ring = (radius: number, style: string, stroke: number, delay = 0) =>
  `<circle class="draw ${style}" style="animation-delay:${n(delay)}s" r="${n(radius)}" stroke-width="${stroke}" pathLength="1" transform="rotate(-90)"/>`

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

/** How far a rune shines beyond its rim. */
const GLOW = 17
const LIT = `<defs><radialGradient id="lit"><stop offset=".45" style="stop-color:var(--violet)" stop-opacity=".62"/><stop offset="1" style="stop-color:var(--violet)" stop-opacity="0"/></radialGradient></defs>`

/**
 * The circle draws itself when the page opens: the rim, the year, the stars, then the runes from the outside in, and
 * last the moon. Every piece is a picture with its own clock, so nothing here depends on two of them being exactly
 * together. The normal look is the finished circle: without animations nothing is missing.
 */
const FIRST_RUNE = 1.5
const NEXT_RUNE = 0.075
const LAST_RUNE = FIRST_RUNE + NEXT_RUNE * CIRCLE.flatMap((group) => group.projects).length
const SUMMON_CSS = `.draw{animation:draw 1.700s ease-in-out backwards}@keyframes draw{from{stroke-dasharray:1 1;stroke-dashoffset:1}to{stroke-dasharray:1 1;stroke-dashoffset:0}}`
  + `.show{animation:show .7s ease-out backwards}@keyframes show{from{opacity:0}}`
  + `.flash{opacity:0;animation:flash .9s ease-out}@keyframes flash{0%{opacity:0;transform:scale(.6)}25%{opacity:1}100%{opacity:0;transform:scale(1.350)}}`
const after = (seconds: number) => `style="animation-delay:${n(seconds)}s"`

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
  const visible = rings.flat().filter(({ x, y, radius, label }) => meet(window, around(x, y, radius + GLOW)) || (label && meet(window, label)))
  const stars = rings.map((all) => {
    const step = starStep(all.length)
    return `<path class="draw s-line" ${after(0.9)} pathLength="1" stroke-width="${phone ? 1.4 : 0.8}" stroke-linejoin="round" d="M${all.map((_, i) => all[(i * step) % all.length]).map(({ x, y, lines }) => `${n(x)} ${n(y + (lines.length * LEADING) / 2)}`).join("L")}Z"/>`
  }).join("")
  // The lines stop before a rune and its name.
  const holes = visible.map(({ x, y, radius, label }) => `<circle cx="${n(x)}" cy="${n(y)}" r="${radius + 4}"/>`
    + (label ? `<rect x="${n(label.left)}" y="${n(label.top)}" width="${n(label.right - label.left)}" height="${n(label.bottom - label.top)}" rx="6"/>` : "")).join("")
  const order = rings.toReversed().flat()
  const drawn = visible.map((spot) => {
    const { project, back, x, y, radius, lines } = spot
    const mood = moodOf(metrics, project.href)
    const start = after(FIRST_RUNE + NEXT_RUNE * order.indexOf(spot))
    return `<g class="show${mood === "awake" ? " quick" : mood === "asleep" ? " asleep" : ""}" ${start}>`
      + (mood === "awake" ? `<circle cx="${n(x)}" cy="${n(y)}" r="${radius + GLOW}" fill="url(#lit)"/>` : "")
      + rune(x, y, radius, project.icon, project.tint, back)
      + `${lines.map((line, i) => text(x, y + radius + LEADING + i * LEADING, line, mood === "asleep" ? { ...NAME, color: "muted" } : NAME)).join("")}</g>`
      + `<g transform="translate(${n(x)} ${n(y)})"><circle class="flash s-violet" ${start} r="${radius}" stroke-width="3"/></g>`
  }).join("")
  const shining = visible.some(({ project }) => moodOf(metrics, project.href) === "awake")

  return (shining ? LIT : "") + ring(RIM, "s-ink", phone ? 2.4 : 1.4) + ring(BAND, "s-line", 0.8, 0.2)
    + `<g class="show" ${after(1)}><path class="s-line" stroke-width="1" d="${starts}"/><path class="s-violet" stroke-width="${phone ? 2.4 : 1.8}" stroke-linecap="round" d="${rays}"/>${months}</g>`
    + `<mask id="gaps" maskUnits="userSpaceOnUse" x="-430" y="-430" width="860" height="860"><rect x="-430" y="-430" width="860" height="860" fill="#fff"/>${holes}</mask>`
    + `<g mask="url(#gaps)">${RINGS.map(({ orbit }) => ring(orbit, "s-line", 0.8, 0.6)).join("")}${stars}</g>`
    + (meet(window, around(0, 0, 64)) ? `${MOON_DEFS}<g class="show" ${after(LAST_RUNE)}>${moon(0, 0, 51, moonOf(metrics.today), "tonight")}</g><circle class="flash s-violet" ${after(LAST_RUNE)} r="54" stroke-width="4"/>` : "") + drawn
}

export function drawTile(metrics: Metrics, { phone, width }: Format, tile: Tile): Picture {
  const [left, top] = [tile.x * CELL - HALF, tile.y * CELL - HALF]
  const scale = width / (HALF * 2)
  const window = { left, top, right: left + tile.width * CELL, bottom: top + tile.height * CELL }
  return {
    width: (width * tile.width) / COLUMNS, height: (width * tile.height) / COLUMNS,
    css: RUNE_CSS + SUMMON_CSS, body: `<g transform="scale(${scale}) translate(${-left} ${-top})">${circle(metrics, phone, window)}</g>`,
  }
}

/** My name, the top of the circle and the cat, who stays here because it could not walk from one picture to another. */
export function drawTop(metrics: Metrics, { phone, width }: Format): Picture {
  const title = text(phone ? -2 : -4, phone ? 48 : 90, "Bianca", { size: phone ? 62 : 104, face: "h" })
  const left = phone ? 0 : COLUMN
  const words = paragraph(left, phone ? 86 : 25, width - left, WORDS, { size: 18, color: "muted" }, 24)
  // On a desktop the number stands on the same line as the name.
  const line = phone ? words.bottom + 44 : 90
  const [value, label] = contributionsIn(metrics)
  const number = text(left, line, value, { size: 34, face: "h" }) + text(left + measure(value, { size: 34, face: "h" }) + 10, line, label, { size: 17, color: "muted" })

  const scale = width / (HALF * 2)
  const height = FIRST * CELL
  const start = line + (phone ? 44 : 58)
  const window = { left: -HALF, top: -HALF, right: HALF, bottom: height - HALF }
  const black = isHalloween(metrics.today)
  const body = (black ? EMBER : "") + title + words.svg + number + `<g transform="translate(${width / 2} ${start + HALF * scale}) scale(${scale})">${circle(metrics, phone, window)}`
    + `<g class="show" ${after(0.8)}>${livingCat(0, -RIM, phone ? 0.95 : 0.62)}</g></g>`
  return { width, height: start + height * scale, css: RUNE_CSS + SUMMON_CSS + CAT_CSS + (black ? BLACK_CAT_CSS : ""), body }
}

/** The bottom of the circle and, on a phone, the names that did not fit inside it. */
export function drawBottom(metrics: Metrics, { phone, width }: Format): Picture {
  const scale = width / (HALF * 2)
  const top = LAST * CELL - HALF
  const body = `<g transform="translate(${width / 2} ${-top * scale}) scale(${scale})">${circle(metrics, phone, { left: -HALF, top, right: HALF, bottom: HALF })}</g>`
  let bottom = (HALF - top) * scale
  if (!phone) return { width, height: bottom, css: RUNE_CSS + SUMMON_CSS, body }
  const names = CIRCLE.map((group) => {
    const title = text(0, bottom + 36, group.name, { size: 23, face: "h" })
    const list = paragraph(0, bottom + 59, width, group.projects.map((project) => plain(project.name)).join(" · "), { size: 16.5, color: "muted" }, 21)
    bottom = list.bottom + 4
    return title + list.svg
  }).join("")
  return { width, height: bottom + 4, css: RUNE_CSS + SUMMON_CSS, body: body + names }
}
