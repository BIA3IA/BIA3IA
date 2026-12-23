import { readFileSync } from "node:fs"
import { join } from "node:path"
import { type DragonId, DRAGONS } from "../config.ts"
import type { Metrics } from "./metrics.ts"
import { isFull, moonOf } from "./moon.ts"
import { beam, fade, NIGHT, randomFrom, roundBottom } from "./night.ts"
import { type Format, n, paragraph, type Picture, plural, text } from "./svg.ts"

const HEADING = "I own three dragons"
const SENTENCE = "They are my computers. A dragon needs a magician, so each one has its own: the AI agent that looks after it."

export const describeDragons = ({ sealed }: Metrics) =>
  `${HEADING}. ${SENTENCE} ${DRAGONS.map((entry) => `${entry.name}, ${entry.place.toLowerCase()}${sealed[entry.repo] === undefined ? "" : `, ${plural(sealed[entry.repo], "commit")}`}. ${entry.effect} Magician: ${entry.agent}.`).join(" ")}`

type Look = {
  /** Scale colour: lit edge, body, shadow. */
  hide: [string, string, string]
  /** Iris: around the pupil, middle, rim. */
  iris: [string, string, string]
  /** One scale, its root at the origin and its tip towards +x. */
  scale: string
  tilt: number
  /** How much of the face comes out of the dark. */
  light: number
}

const LOOKS: Record<DragonId, Look> = {
  black: {
    hide: ["#6e6377", "#2f2836", "#0d0b10"], iris: ["#ffd9a0", "#e5262f", "#4d0510"], tilt: 9, light: 1.9,
    scale: "M-7-9C2-12 10-8 21 0C10 8 2 12-7 9Z",
  },
  white: {
    hide: ["#ffffff", "#c3d0e4", "#6d7f9e"], iris: ["#dffaff", "#2f8fef", "#0a2663"], tilt: 3, light: 1.4,
    scale: "M-7-11C6-13 17-8 17 0C17 8 6 13-7 11Z",
  },
  silver: {
    hide: ["#d9d5e8", "#827d99", "#37334a"], iris: ["#e6d4ff", "#6a45e0", "#1e1057"], tilt: 6, light: 1.5,
    scale: "M-7-10L8-9L19 0L8 9L-7 10Z",
  },
}

/** The room of an eye. Its scales go further, under the words and towards the next one. */
const WIDE = 282
const TALL = 232
const SKIN = { width: 372, height: 300 }
/** The dark they get lost in. */
const DARK = "#0b0716"
const OPENING = "M-84 14C-62-26-22-47 18-42C50-38 72-22 88-6C66 22 32 40-6 39C-40 38-64 28-84 14Z"

const FRAME = `x="${-SKIN.width / 2}" y="${-SKIN.height / 2}" width="${SKIN.width}" height="${SKIN.height}"`
/** Half the side of the bitmap of an iris. */
const ROUND = 56
const IRIS = `x="${-ROUND}" y="${-ROUND}" width="${ROUND * 2}" height="${ROUND * 2}"`
const SEEDS: Record<DragonId, number> = { black: 1009, white: 8928, silver: 16_847 }

/** The scales around an eye, lost in the dark one by one. They never move, so `bake.ts` turns them into a bitmap: drawing hundreds of them at every frame is slow. */
export function scalesOf(id: DragonId): string {
  const { hide, scale, tilt } = LOOKS[id]
  const next = randomFrom(SEEDS[id])

  const place = (x: number, y: number, turn: number, size: number, light: number) => light < 0.03 ? ""
    : `<use href="#${id}-s" transform="translate(${n(x)} ${n(y)}) rotate(${n(turn)}) scale(${n(size)})" opacity="${n(Math.min(1, light))}"/>`

  // The scales of the face go back from the nose, on the left, and part around the eye like water around a stone.
  let scales = ""
  const [across, down] = [15, 13.5]
  for (let column = 14; column >= -14; column--) for (let row = -12; row <= 12; row++) {
    const [x, y] = [column * across + (next() - 0.5) * 3, (row + (column % 2 ? 0.5 : 0)) * down + (next() - 0.5) * 3]
    const [u, v] = [x / 96, y / 50]
    const far = u * u + v * v
    if (far < 0.8) continue
    const turn = (Math.atan2(((-2 * u * v) / far ** 2) * 0.8 - 0.12, 1 - (u * u - v * v) / far ** 2 + 0.12) * 180) / Math.PI
    scales += place(x, y, turn, (0.72 + 0.16 * Math.min(3, Math.sqrt(far))) * (0.94 + next() * 0.12), LOOKS[id].light - Math.hypot((x - 12) / 150, (y + 16) / (y > -16 ? 80 : 100)) * (1 + next() * 0.35))
  }
  // Small ones along the lower lid, and a crest of long ones over the eye.
  for (let i = 0; i <= 15; i++) {
    const angle = ((12 + i * 10.4) * Math.PI) / 180
    scales += place(Math.cos(angle) * 88, Math.sin(angle) * 43 + 1, (Math.atan2(Math.sin(angle) * 1.7, Math.cos(angle)) * 180) / Math.PI, 0.6, 0.95)
  }
  for (const [size, lift] of [[1.75, 9], [1.2, 0]]) for (let i = 0; i <= 10; i++) {
    const angle = ((348 - i * 14.6 - lift) * Math.PI) / 180
    const back = 1 - i / 11
    scales += place(Math.cos(angle) * (88 + lift), Math.sin(angle) * (45 + lift), -32 - (i / 10) * 62, size * (0.62 + back * 0.55), 1)
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-SKIN.width / 2} ${-SKIN.height / 2} ${SKIN.width} ${SKIN.height}"><defs><path id="${id}-s" d="${scale}" fill="url(#${id}-h)" stroke="${hide[2]}" stroke-width="1"/>`
    + `<linearGradient id="${id}-h"><stop offset="0" stop-color="${hide[2]}"/><stop offset=".55" stop-color="${hide[1]}"/><stop offset="1" stop-color="${hide[0]}"/></linearGradient>`
    + `<radialGradient id="dark"><stop offset=".6" stop-color="#fff"/><stop offset=".99" stop-color="#fff" stop-opacity="0"/></radialGradient><mask id="fade"><rect ${FRAME} fill="url(#dark)"/></mask></defs>`
    + `<g mask="url(#fade)"><rect ${FRAME} fill="${DARK}"/><g transform="rotate(${tilt})">${scales}</g></g></svg>`
}

/** The iris with its fibres. It moves only as a whole, so it is a bitmap too. */
export function irisOf(id: DragonId): string {
  const { iris } = LOOKS[id]
  const next = randomFrom(SEEDS[id])
  const fibres = (count: number, from: number, to: number, spread: number) => Array.from({ length: count }, (_, i) => {
    const angle = ((i + next() * 0.7) / count) * Math.PI * 2
    const [start, end, bend] = [from + next() * 5, to - next() * spread, angle + (next() - 0.5) * 0.12]
    const at = (turn: number, r: number) => `${n(Math.cos(turn) * r)} ${n(Math.sin(turn) * r)}`
    return `M${at(angle, start)}Q${at(bend, (start + end) / 2)} ${at(angle, end)}`
  }).join("")

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-ROUND} ${-ROUND} ${ROUND * 2} ${ROUND * 2}"><defs><radialGradient id="i"><stop offset=".12" stop-color="${iris[0]}"/><stop offset=".5" stop-color="${iris[1]}"/><stop offset="1" stop-color="${iris[2]}"/></radialGradient></defs>`
    + `<circle r="54" fill="url(#i)"/><g fill="none" stroke-linecap="round"><path stroke="${iris[0]}" stroke-width=".9" opacity=".6" d="${fibres(84, 12, 42, 20)}"/><path stroke="${iris[2]}" stroke-width="1.3" opacity=".65" d="${fibres(72, 24, 54, 9)}"/><circle r="53" stroke="#08060b" stroke-width="5" opacity=".7"/></g></svg>`
}

/** An eye seen from very close, with the scales around it. `burning` is for the nights of full moon. */
function eye(id: DragonId, burning: boolean): string {
  const { hide, iris, tilt } = LOOKS[id]
  const bitmap = (name: string) => `data:image/webp;base64,${readFileSync(join(import.meta.dirname, "..", "scales", `${name}.webp`)).toString("base64")}`

  return `<defs>`
    + `<radialGradient id="${id}-f"><stop offset=".3" stop-color="${iris[1]}" stop-opacity=".8"/><stop offset=".62" stop-color="${iris[1]}" stop-opacity=".34"/><stop offset="1" stop-color="${iris[1]}" stop-opacity="0"/></radialGradient>`
    + (burning ? `<radialGradient id="${id}-b"><stop offset=".1" stop-color="#fff" stop-opacity=".9"/><stop offset=".45" stop-color="${iris[0]}" stop-opacity=".6"/><stop offset="1" stop-color="${iris[1]}" stop-opacity="0"/></radialGradient>` : "")
    + `<linearGradient id="${id}-d" x2="0" y2="1"><stop offset="0" stop-color="#050308" stop-opacity=".85"/><stop offset=".42" stop-color="#050308" stop-opacity="0"/></linearGradient>`
    + `<clipPath id="${id}-c"><path d="${OPENING}"/></clipPath></defs>`
    + `<ellipse rx="150" ry="112" fill="url(#${id}-f)" opacity=".2"/><image ${FRAME} href="${bitmap(id)}"/><g transform="rotate(${tilt})">${burning ? `<ellipse class="fire" rx="156" ry="112" fill="url(#${id}-f)"/>` : ""}`
    + `<path d="${OPENING}" fill="#08060b" stroke="#08060b" stroke-width="13" stroke-linejoin="round"/><path d="${OPENING}" fill="none" stroke="${hide[1]}" stroke-width="7" stroke-linejoin="round"/><path d="${OPENING}" fill="${iris[2]}" stroke="#08060b" stroke-width="3" stroke-linejoin="round"/>`
    + `<g clip-path="url(#${id}-c)"><g class="look"><g transform="translate(2 -2)"><image ${IRIS} href="${bitmap(`${id}-iris`)}"/>${burning ? `<circle class="fire" r="52" fill="url(#${id}-b)"/>` : ""}`
    + `<path class="slit" d="M0-50C11-22 11 22 0 50C-11 22-11-22 0-50Z" fill="#050308" stroke="${iris[0]}" stroke-width="1.2" stroke-opacity=".7"/></g></g>`
    + `<ellipse cx="-17" cy="-20" rx="9" ry="5.500" fill="#fff" opacity=".9" transform="rotate(-24 -17 -20)"/><circle cx="20" cy="17" r="2.600" fill="#fff" opacity=".55"/>`
    + `<path d="${OPENING}" fill="url(#${id}-d)"/><path class="lid" d="M-100-60H100V48C60 34-50 34-100 48Z" fill="${hide[1]}" stroke="#08060b" stroke-width="4"/></g></g>`
}

const CSS = DRAGONS.map((_, i) => `.d${i} .lid{animation-delay:${2 + i * 2.7}s}.d${i} .look{animation-delay:${i * -3.1}s}`).join("")
  + `.lid{transform:translateY(-112px);animation:blink 9s linear infinite}@keyframes blink{0%,95%,100%{transform:translateY(-112px)}96.800%,97.600%{transform:translateY(0)}}`
  + `.look{animation:look 11s ease-in-out infinite}@keyframes look{0%,30%,100%{transform:translateX(0)}36%,52%{transform:translateX(13px)}60%,82%{transform:translateX(-12px)}}`
  + `.slit{animation:slit 7s ease-in-out infinite alternate}@keyframes slit{0%,40%{transform:scaleX(1)}70%,100%{transform:scaleX(.55)}}`
  + `.fire{animation:fire 3.200s ease-in-out infinite alternate}@keyframes fire{from{opacity:.55}to{opacity:.95}}`

/** A crystal that grows from (x, y), with its light side and its dark one. */
function crystal(x: number, y: number, height: number, lean: number, [light, body, dark]: string[]): string {
  const wide = height * 0.17
  const at = (side: number, up: number) => `${n(x + side * wide + lean * up)} ${n(y - height * up)}`
  return `<path fill="${body}" d="M${at(-1, -0.1)}L${at(-1, 0.72)}L${at(0, 1)}L${at(0.25, 0.66)}L${at(0.25, -0.1)}Z"/><path fill="${dark}" d="M${at(0.25, -0.1)}L${at(0.25, 0.66)}L${at(0, 1)}L${at(1, 0.76)}L${at(1, -0.1)}Z"/><path fill="${light}" d="M${at(-1, 0.72)}L${at(0, 1)}L${at(0.25, 0.66)}L${at(-0.4, 0.58)}Z"/>`
}
const GEMS = [["#d9b8ff", "#8a55e0", "#4b2a92"], ["#ffc0ea", "#d052a4", "#7a2569"], ["#b8dcff", "#4a83e4", "#25418f"]]

/** Rocks along a line, as peaks that go down from the roof (`way` 1) or up from the ground (`way` -1). */
function rocks(width: number, y: number, way: 1 | -1, most: number, step: number, seed: number): string {
  const random = randomFrom(seed)
  let d = `M0 ${n(y)}`
  for (let x = 0; x < width;) {
    const wide = step * (0.5 + random())
    // Now and then a long one.
    const long = most * (random() < 0.3 ? 0.7 + random() * 0.3 : 0.12 + random() * 0.3)
    d += `L${n(x + wide * 0.32)} ${n(y + way * long * 0.36)}L${n(x + wide * 0.5)} ${n(y + way * long)}L${n(x + wide * 0.66)} ${n(y + way * long * 0.42)}L${n(x + wide)} ${n(y + way * random() * 5)}`
    x += wide
  }
  return d
}

/** The cave under the floor of the potions. */
export function drawDragons(metrics: Metrics, { phone, width }: Format): Picture {
  const [left, roof] = [phone ? 14 : 16, 26]
  const title = text(left, roof + (phone ? 92 : 100), HEADING, { size: phone ? 30 : 36, face: "h" })
  const words = paragraph(left + 1, roof + (phone ? 118 : 127), width - 28, SENTENCE, { size: 16.5, color: "muted" }, 20)
  const zoom = phone ? 1.12 : 1
  let y = words.bottom + (phone ? 8 : 22)
  let lowest = 0
  const body = DRAGONS.map((entry, i) => {
    const x = phone ? 0 : i * WIDE
    const under = y + TALL * zoom - 14
    const mine = metrics.sealed[entry.repo]
    const effect = paragraph(x + left, under + 52, phone ? width - 28 : WIDE - 30, entry.effect, { size: 16.5 }, 20)
    const agent = effect.bottom + 26
    const face = `<g class="d${i}" transform="translate(${n(phone ? width / 2 : x + WIDE / 2)} ${n(y + (TALL * zoom) / 2)}) scale(${zoom})">${eye(entry.id, isFull(moonOf(metrics.today)))}</g>`
    const svg = text(x + left, under, entry.name, { size: 25, face: "h" })
      + text(x + left, under + 24, `${entry.place}${mine === undefined ? "" : ` · ${plural(mine, "commit")}`}`, { size: 15.5, color: "muted" })
      + effect.svg + text(x + left, agent, entry.agent, { size: 17, face: "b", color: "violet" })
    lowest = Math.max(lowest, agent)
    if (phone) y = agent + 14
    return [face, svg]
  })

  const height = Math.round(lowest + 104)
  const clusters = phone ? [22, 196, 322] : [30, 292, 560, 812]
  const gems = clusters.map((x, i) => {
    const [a, b] = [GEMS[i % 3], GEMS[(i + 1) % 3]]
    return `<ellipse cx="${x}" cy="${height - 24}" rx="74" ry="50" fill="url(#gem${i % 3})"/>${crystal(x - 15, height - 14, 34, -9, b)}${crystal(x + 17, height - 14, 27, 10, a)}${crystal(x, height - 14, 54, i % 2 ? 4 : -4, a)}`
  }).join("")
  const defs = `<defs>${fade("cave", "#0f0a1e", NIGHT.top)}${GEMS.map(([, color], i) => `<radialGradient id="gem${i}"><stop stop-color="${color}" stop-opacity=".36"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>`).join("")}<clipPath id="corners"><path d="${roundBottom(width, height)}"/></clipPath></defs>`
  return {
    width, height, css: CSS,
    body: `${defs}<g clip-path="url(#corners)"><rect width="${width}" height="${height}" fill="url(#cave)"/>`
      + `<path fill="#1b1230" d="${rocks(width, roof, 1, 62, 46, 77)}V0H0Z"/><path fill="#251a40" d="${rocks(width, roof, 1, 34, 34, 21)}V0H0Z"/>`
      + `${beam(width, 0, roof - 5)}${body.map(([face]) => face).join("")}${body.map(([, svg]) => svg).join("")}<path fill="#1b1230" d="${rocks(width, height - 20, -1, 30, 52, 9)}V${height}H0Z"/>${gems}<path fill="#251a40" d="${rocks(width, height - 9, -1, 15, 40, 5)}V${height}H0Z"/>${title}${words.svg}</g>`,
  }
}
