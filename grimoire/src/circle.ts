import { DRAGONS, type Family, GROUPS, LOGIN, type Project } from "../config.ts"
import { BLACK_CAT_CSS, CAT_CSS, EMBER, livingCat } from "./cat.ts"
import { eyeColor } from "./dragons.ts"
import { EVERY, motionCss, RUNE_CSS, rune } from "./icons.ts"
import { lastYear, type Metrics, type Mood, moodOf, starStep, total } from "./metrics.ts"
import { MOON_DEFS, moon, moonOf } from "./moon.ts"
import { COLUMN, type Format, measure, n, paragraph, type Picture, text, thousands, wrap } from "./svg.ts"
import { COLUMNS, cut, type Target, type Tile } from "./tiles.ts"

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
const WORDS = "I build small things for my friends, bigger ones for my student association, and too many of both after midnight."

/** A dragon has a colour of its own, everything else has the one of its family. */
type Spell = Project & { family: Family | "dragon"; color: string }
const MACHINES = { name: "Dragons", ring: 1, family: "dragon", projects: DRAGONS.map(({ id, repo }): Spell => ({ name: repo.split("/")[1], icon: "eye", family: "dragon", color: `color-mix(in srgb, ${eyeColor(id)} 78%, var(--ink))` })) } as const
export const CIRCLE = [MACHINES, ...GROUPS.map((group) => ({ ...group, projects: group.projects.map((project): Spell => ({ ...project, family: group.family, color: `var(--${group.family})` })) }))]
const plain = (name: string) => name.replace(/\.$/, "")

/** What the private projects and everything that is not a project open. */
export const ELSEWHERE = `https://github.com/${LOGIN}?tab=repositories`

/**
 * Around the moon, between the rays: how far out each ring is and where it starts, in turns from the top. The odd numbers
 * were searched for, so that no rune touches a name and every rune fits in a picture of its own. The tests check both.
 */
export const RINGS = [
  { ring: 1, orbit: 113, start: 0.077 },
  { ring: 2, orbit: 215.3, start: 0.048 },
  { ring: 3, orbit: 316.8, start: 0.008 },
]

/** The circle is always laid out in these units, and is as wide as the page. */
const RIM = 421
export const HALF = 427
const BAND = RIM - 24
export const CELL = (HALF * 2) / COLUMNS
/** The rows with something to click. The strips above and below them are two pictures as wide as the page. */
export const FIRST = 9
export const LAST = COLUMNS - FIRST

/** The whole calendar, a few days more than a year, because that is the total GitHub shows on the profile. */
const contributionsIn = (metrics: Metrics) => [thousands(total(Object.values(metrics.days))), "contributions in a year"]
const isHalloween = (day: string) => day.endsWith("-10-31")

export const describeCircle = (metrics: Metrics) =>
  `${WORDS} ${contributionsIn(metrics).join(" ")}. A magic circle with my projects in it, a dial of my year around them, tonight's moon in the middle and a cat walking on top of it: `
  + `${CIRCLE.flatMap((group) => group.projects).map((project) => plain(project.name)).join(", ")}.`

const polar = (turn: number, radius: number) => [Math.cos((turn - 0.25) * Math.PI * 2) * radius, Math.sin((turn - 0.25) * Math.PI * 2) * radius]
const point = (turn: number, radius: number) => polar(turn, radius).map(n).join(" ")

type Hidden = (x: number, y: number) => boolean
/** Something drawn in one stroke: where the pen is at every moment from 0 to 1, and the path between two of them. */
type Line = { at: (moment: number) => number[]; path: (from: number, to: number) => string; length: number; start: number; seconds: number }
/** Clockwise from the top, which is today. */
const ring = (radius: number, start: number): Line =>
  ({ at: (moment) => polar(moment, radius), path: (from, to) => `M${point(from, radius)}A${n(radius)} ${n(radius)} 0 0 1 ${point(to, radius)}`, length: radius * Math.PI * 2, start, seconds: 1.7 })
function straight([x1, y1]: number[], [x2, y2]: number[], start: number, seconds: number): Line {
  const at = (moment: number) => [x1 + (x2 - x1) * moment, y1 + (y2 - y1) * moment]
  return { at, path: (from, to) => `M${at(from).map(n).join(" ")}L${at(to).map(n).join(" ")}`, length: Math.hypot(x2 - x1, y2 - y1), start, seconds }
}

/**
 * Only the parts of a line that can be seen, each drawn when the pen gets there. A mask would be simpler, but then
 * every picture has to draw the whole circle again at every frame, and the page stutters.
 */
function trace({ at, path, length, start, seconds }: Line, hidden: Hidden): string {
  const steps = Math.ceil(length)
  let drawn = ""
  let from = -1
  for (let i = 0; i <= steps; i++) {
    const [x, y] = at(i / steps)
    const seen = !hidden(x, y)
    if (seen && from < 0) from = i
    // An arc cannot be longer than half a circle, so a long line is drawn in thirds.
    if (from < 0 || (seen && i < steps && i - from < steps / 3)) continue
    const to = seen ? i : i - 1
    if (to > from) drawn += `<path style="animation:draw ${n(((to - from) / steps) * seconds)}s linear ${n(start + (from / steps) * seconds)}s backwards" pathLength="1" d="${path(from / steps, to / steps)}"/>`
    from = seen ? i : -1
  }
  return drawn
}

export type Box = { left: number; top: number; right: number; bottom: number }
const around = (x: number, y: number, radius: number): Box => ({ left: x - radius, top: y - radius, right: x + radius, bottom: y + radius })
const meet = (a: Box, b: Box) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom

const NAME = { size: 17.5, face: "h", anchor: "middle" } as const
const LEADING = 17.5

export type Spot = { project: Spell; back: boolean; x: number; y: number; radius: number; lines: string[]; label?: Box }

/** The lines stop before a rune and its name. */
export const under = (all: Spot[]): Hidden => (x, y) => all.some((spot) => Math.hypot(x - spot.x, y - spot.y) < spot.radius + 4
  || (spot.label && x > spot.label.left && x < spot.label.right && y > spot.label.top && y < spot.label.bottom))

/** Where every rune goes. On a phone the names would be too small to read, so the runes are larger and have none. */
export function spots(phone: boolean): Spot[][] {
  return RINGS.map(({ ring, orbit, start }) => {
    const groups = CIRCLE.filter((group) => group.ring === ring).map((group) => group.projects)
    // Around the moon a dragon sits between two hackathons, so that their triangles cross.
    const projects = ring === 1 ? groups[0].flatMap((_, i) => groups.map((group) => group[i])) : groups.flat()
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
export const lit = (family: string) => `<radialGradient id="lit-${family}"><stop offset=".45" style="stop-color:var(--${family})" stop-opacity=".62"/><stop offset="1" style="stop-color:var(--${family})" stop-opacity="0"/></radialGradient>`

/** Where the lines of the circle meet a rune: on its ring, between the drawing and the name. */
const knot = ({ y, x, lines }: Spot) => [x, y + (lines.length * LEADING) / 2]

/**
 * One star for every family, in its colour. Between two dragons the line goes from the colour of one to the colour of the
 * other. From `wait` on the stars pulse, one family after the other, and the light runs from line to line.
 */
export function stars(all: Spot[], phone: boolean, hidden: Hidden, wait?: number): string {
  const families = [...Map.groupBy(all, ({ project }) => project.family)]
  const drawn = families.map(([family, members], turn) => {
    if (members.length < 2) return ""
    const step = starStep(members.length)
    const seconds = 1.7 / members.length
    return members.map((_, i) => {
      const [from, to] = [members[(i * step) % members.length], members[((i + 1) * step) % members.length]]
      const traced = trace(straight(knot(from), knot(to), 0.9 + i * seconds, seconds), hidden)
      const lines = traced && wait !== undefined ? `<g class="alive pulse" style="--wait:${n(wait + (EVERY * turn) / families.length + (i * seconds) / 2)}s">${traced}</g>` : traced
      if (!lines || family !== "dragon") return lines && `<g class="s-${family}">${lines}</g>`
      const [[x1, y1], [x2, y2]] = [knot(from), knot(to)].map((at) => at.map(n))
      return `<linearGradient id="scale-${i}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"><stop offset=".2" stop-color="${from.project.color}"/><stop offset=".8" stop-color="${to.project.color}"/></linearGradient>`
        + `<g fill="none" stroke="url(#scale-${i})">${lines}</g>`
    }).join("")
  }).join("")
  return drawn && `<g stroke-width="${phone ? 2 : 1.2}" stroke-opacity=".75">${drawn}</g>`
}

/**
 * The circle draws itself when the page opens: the rim, the year, the stars, then the runes from the outside in, and
 * last the moon. Every piece is a picture with its own clock, so nothing here depends on two of them being exactly
 * together. The normal look is the finished circle: without animations nothing is missing.
 */
const FIRST_RUNE = 1.5
const NEXT_RUNE = 0.075
const LAST_RUNE = FIRST_RUNE + NEXT_RUNE * CIRCLE.flatMap((group) => group.projects).length
/** When the drawings start to move, once the circle is finished. */
const ALIVE = LAST_RUNE + 1.5
const SUMMON_CSS = `@keyframes draw{from{stroke-dasharray:1 1;stroke-dashoffset:1}to{stroke-dasharray:1 1;stroke-dashoffset:0}}`
  + `.show{animation:show .7s ease-out backwards}@keyframes show{from{opacity:0}}`
  + `.flash{opacity:0;animation:flash .9s ease-out}@keyframes flash{0%{opacity:0;transform:scale(.6)}25%{opacity:1}100%{opacity:0;transform:scale(1.350)}}`
const after = (seconds: number) => `style="animation-delay:${n(seconds)}s"`

/** A rune with its name, lit or dim according to its mood. `wait` is when its drawing starts to move, if it does. */
export function drawRune(spot: Spot, mood: Mood, seconds: number, wait?: number): string {
  const { project, back, x, y, radius, lines } = spot
  const start = after(seconds)
  return `<g style="color:${project.color}"><g class="show${mood === "awake" ? " quick" : mood === "asleep" ? " asleep" : ""}" ${start}>`
    + (mood === "awake" ? `<circle cx="${n(x)}" cy="${n(y)}" r="${radius + GLOW}" fill="url(#lit-${project.family})"/>` : "")
    + rune(x, y, radius, project.icon, project.family === "dragon", back, wait)
    + `${lines.map((line, i) => text(x, y + radius + LEADING + i * LEADING, line, mood === "asleep" ? { ...NAME, color: "muted" } : NAME)).join("")}</g>`
    + `<g transform="translate(${n(x)} ${n(y)})"><circle class="flash s-own" ${start} r="${radius}" stroke-width="3"/></g></g>`
}

/** What can be seen of the circle through a window, so that a piece does not carry the whole drawing. */
export function circle(metrics: Metrics, phone: boolean, window: Box): string {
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
  const order = rings.toReversed().flat()
  const drawn = visible.map((spot) => {
    const turn = order.indexOf(spot)
    // One after the other, and only in the pictures that show the drawing: the ones around it have nothing to draw again.
    const holds = meet(window, around(spot.x, spot.y, spot.radius * 0.6))
    return drawRune(spot, moodOf(metrics, spot.project.href), FIRST_RUNE + NEXT_RUNE * turn, holds ? ALIVE + (EVERY * turn) / order.length : undefined)
  }).join("")
  const shining = [...new Set(visible.filter(({ project }) => moodOf(metrics, project.href) === "awake").map(({ project }) => project.family))]

  // A little beyond the edges, so that two pictures meet in the middle of a line.
  const outside: Hidden = (x, y) => x < window.left - 3 || x > window.right + 3 || y < window.top - 3 || y > window.bottom + 3
  const covered = under(visible)
  const hidden: Hidden = (x, y) => outside(x, y) || covered(x, y)
  const orbits = RINGS.map(({ orbit }) => trace(ring(orbit, 0.6), hidden)).join("")

  return (shining.length ? `<defs>${shining.map(lit).join("")}</defs>` : "")
    + `<g class="s-ink" stroke-width="${phone ? 2.4 : 1.4}">${trace(ring(RIM, 0), outside)}</g><g class="s-line" stroke-width=".8">${trace(ring(BAND, 0.2), outside)}${orbits}</g>`
    + `<g class="show" ${after(1)}><path class="s-line" stroke-width="1" d="${starts}"/><path class="s-violet" stroke-width="${phone ? 2.4 : 1.8}" stroke-linecap="round" d="${rays}"/>${months}</g>`
    + stars(rings.flat(), phone, hidden, ALIVE)
    + (meet(window, around(0, 0, 64)) ? `${MOON_DEFS}<g class="show" ${after(LAST_RUNE)}>${moon(0, 0, 51, moonOf(metrics.today), "tonight")}</g><circle class="flash s-violet" ${after(LAST_RUNE)} r="54" stroke-width="4"/>` : "") + drawn
}

export function drawTile(metrics: Metrics, { phone, width }: Format, tile: Tile): Picture {
  const [left, top] = [tile.x * CELL - HALF, tile.y * CELL - HALF]
  const scale = width / (HALF * 2)
  const window = { left, top, right: left + tile.width * CELL, bottom: top + tile.height * CELL }
  const drawn = circle(metrics, phone, window)
  return {
    width: (width * tile.width) / COLUMNS, height: (width * tile.height) / COLUMNS,
    css: RUNE_CSS + SUMMON_CSS + motionCss(drawn), body: `<g transform="scale(${scale}) translate(${-left} ${-top})">${drawn}</g>`,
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
  const drawn = circle(metrics, phone, window)
  const body = (black ? EMBER : "") + title + words.svg + number + `<g transform="translate(${width / 2} ${start + HALF * scale}) scale(${scale})">${drawn}`
    + `<g class="show" ${after(0.8)}>${livingCat(0, -RIM, phone ? 0.95 : 0.62)}</g></g>`
  return { width, height: start + height * scale, css: RUNE_CSS + SUMMON_CSS + motionCss(drawn) + CAT_CSS + (black ? BLACK_CAT_CSS : ""), body }
}

/** The bottom of the circle and, on a phone, the names that did not fit inside it. */
export function drawBottom(metrics: Metrics, { phone, width }: Format): Picture {
  const scale = width / (HALF * 2)
  const top = LAST * CELL - HALF
  const body = `<g transform="translate(${width / 2} ${-top * scale}) scale(${scale})">${circle(metrics, phone, { left: -HALF, top, right: HALF, bottom: HALF })}</g>`
  let bottom = (HALF - top) * scale
  const css = RUNE_CSS + SUMMON_CSS + motionCss(body)
  if (!phone) return { width, height: bottom, css, body }
  const names = CIRCLE.map((group) => {
    const title = text(0, bottom + 36, group.name, { size: 23, face: "h", color: group.family === "dragon" ? "ink" : group.family })
    const list = paragraph(0, bottom + 59, width, group.projects.map((project) => plain(project.name)).join(" · "), { size: 16.5, color: "muted" }, 21)
    bottom = list.bottom + 4
    return title + list.svg
  }).join("")
  return { width, height: bottom + 4, css, body: body + names }
}
