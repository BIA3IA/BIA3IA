import { readFileSync } from "node:fs"
import { join } from "node:path"
import { type DragonId, DRAGONS } from "../config.ts"
import type { Metrics } from "./metrics.ts"
import { isFull, moonOf } from "./moon.ts"
import { type Format, intro, n, paragraph, type Picture, plural, text } from "./svg.ts"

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
}

/** Real colours in both themes: a white dragon stays white on a dark page. */
const LOOKS: Record<DragonId, Look> = {
  black: {
    hide: ["#5a5260", "#26212b", "#0d0b10"], iris: ["#ffd9a0", "#e5262f", "#4d0510"], tilt: 9,
    scale: "M-7-9C2-12 10-8 21 0C10 8 2 12-7 9Z",
  },
  white: {
    hide: ["#ffffff", "#c3d0e4", "#6d7f9e"], iris: ["#dffaff", "#2f8fef", "#0a2663"], tilt: 3,
    scale: "M-7-11C6-13 17-8 17 0C17 8 6 13-7 11Z",
  },
  silver: {
    hide: ["#d9d5e8", "#827d99", "#37334a"], iris: ["#e6d4ff", "#6a45e0", "#1e1057"], tilt: 6,
    scale: "M-7-10L8-9L19 0L8 9L-7 10Z",
  },
}

/** Always the same numbers for the same dragon, so its scales never move. */
function* scatter(seed: number): Generator<number> {
  for (let state = seed; ;) {
    state = (state * 48_271) % 2_147_483_647
    yield state / 2_147_483_647
  }
}

const WIDE = 274
const TALL = 210
const OPENING = "M-84 14C-62-26-22-47 18-42C50-38 72-22 88-6C66 22 32 40-6 39C-40 38-64 28-84 14Z"

const FRAME = `x="${-WIDE / 2}" y="${-TALL / 2}" width="${WIDE}" height="${TALL}"`
const SEEDS: Record<DragonId, number> = { black: 1009, white: 8928, silver: 16_847 }

/** The scales around an eye. They never move, so `bake.ts` turns them into a bitmap: drawing hundreds of them at every frame is slow. */
export function scalesOf(id: DragonId): string {
  const { hide, scale, tilt } = LOOKS[id]
  const random = scatter(SEEDS[id])
  const next = () => random.next().value as number

  // Rows of scales, drawn from the far ones in: every row covers the roots of the one behind it.
  let scales = ""
  for (let row = 9; row >= 0; row--) {
    const [a, b, size] = [84 + row * 14.5, 41 + row * 14.5, 0.62 + row * 0.085]
    const around = Math.round((Math.PI * (a + b)) / (21 * size))
    for (let i = 0; i < around; i++) {
      const angle = ((i + (row % 2) / 2) / around) * Math.PI * 2
      const [x, y] = [Math.cos(angle) * a, Math.sin(angle) * b]
      if (Math.abs(x) > WIDE / 2 + 24 || Math.abs(y) > TALL / 2 + 24) continue
      const turn = (Math.atan2(Math.sin(angle) * a, Math.cos(angle) * b) * 180) / Math.PI
      scales += `<use href="#${id}-s" transform="translate(${n(x)} ${n(y)}) rotate(${n(turn)}) scale(${n(size * (0.94 + next() * 0.12))})" opacity="${n(0.8 + next() * 0.2)}"/>`
    }
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-WIDE / 2} ${-TALL / 2} ${WIDE} ${TALL}"><defs><path id="${id}-s" d="${scale}" fill="url(#${id}-h)" stroke="${hide[2]}" stroke-width="1"/>`
    + `<linearGradient id="${id}-h"><stop offset="0" stop-color="${hide[2]}"/><stop offset=".55" stop-color="${hide[1]}"/><stop offset="1" stop-color="${hide[0]}"/></linearGradient></defs>`
    + `<rect ${FRAME} fill="${hide[2]}"/><g transform="rotate(${tilt})">${scales}</g></svg>`
}

/** An eye seen from very close, with the scales around it. `burning` is for the nights of full moon. */
function eye(id: DragonId, burning: boolean): string {
  const { hide, iris, tilt } = LOOKS[id]
  const random = scatter(SEEDS[id])
  const next = () => random.next().value as number
  const scales = readFileSync(join(import.meta.dirname, "..", "scales", `${id}.webp`)).toString("base64")

  const fibres = (count: number, from: number, to: number, spread: number) => Array.from({ length: count }, (_, i) => {
    const angle = ((i + next() * 0.7) / count) * Math.PI * 2
    const [start, end, bend] = [from + next() * 5, to - next() * spread, angle + (next() - 0.5) * 0.12]
    const at = (turn: number, r: number) => `${n(Math.cos(turn) * r)} ${n(Math.sin(turn) * r)}`
    return `M${at(angle, start)}Q${at(bend, (start + end) / 2)} ${at(angle, end)}`
  }).join("")

  return `<defs>`
    + `<radialGradient id="${id}-i"><stop offset=".12" stop-color="${iris[0]}"/><stop offset=".5" stop-color="${iris[1]}"/><stop offset="1" stop-color="${iris[2]}"/></radialGradient>`
    + (burning ? `<radialGradient id="${id}-f"><stop offset=".3" stop-color="${iris[1]}"/><stop offset="1" stop-color="${iris[1]}" stop-opacity="0"/></radialGradient><radialGradient id="${id}-b"><stop offset=".1" stop-color="#fff" stop-opacity=".9"/><stop offset=".45" stop-color="${iris[0]}" stop-opacity=".6"/><stop offset="1" stop-color="${iris[1]}" stop-opacity="0"/></radialGradient>` : "")
    + `<radialGradient id="${id}-v" cx=".5" cy=".48" r=".68"><stop offset=".45" stop-color="#07060a" stop-opacity="0"/><stop offset="1" stop-color="#07060a" stop-opacity=".78"/></radialGradient>`
    + `<linearGradient id="${id}-d" x2="0" y2="1"><stop offset="0" stop-color="#050308" stop-opacity=".85"/><stop offset=".42" stop-color="#050308" stop-opacity="0"/></linearGradient>`
    + `<clipPath id="${id}-c"><path d="${OPENING}"/></clipPath><clipPath id="${id}-p"><rect ${FRAME}/></clipPath></defs>`
    + `<g clip-path="url(#${id}-p)"><image ${FRAME} href="data:image/webp;base64,${scales}"/><g transform="rotate(${tilt})">${burning ? `<ellipse class="fire" rx="150" ry="104" fill="url(#${id}-f)"/>` : ""}`
    + `<path d="${OPENING}" fill="#08060b" stroke="#08060b" stroke-width="13" stroke-linejoin="round"/><path d="${OPENING}" fill="none" stroke="${hide[1]}" stroke-width="7" stroke-linejoin="round"/><path d="${OPENING}" fill="${iris[2]}" stroke="#08060b" stroke-width="3" stroke-linejoin="round"/>`
    + `<g clip-path="url(#${id}-c)"><g class="look"><circle cx="2" cy="-2" r="54" fill="url(#${id}-i)"/>`
    + `<g transform="translate(2 -2)" fill="none" stroke-linecap="round"><path stroke="${iris[0]}" stroke-width=".9" opacity=".6" d="${fibres(84, 12, 42, 20)}"/><path stroke="${iris[2]}" stroke-width="1.3" opacity=".65" d="${fibres(72, 24, 54, 9)}"/><circle r="53" stroke="#08060b" stroke-width="5" opacity=".7"/>${burning ? `<circle class="fire" r="52" fill="url(#${id}-b)"/>` : ""}`
    + `<path class="slit" d="M0-50C11-22 11 22 0 50C-11 22-11-22 0-50Z" fill="#050308" stroke="${iris[0]}" stroke-width="1.2" stroke-opacity=".7"/></g></g>`
    + `<ellipse cx="-17" cy="-20" rx="9" ry="5.500" fill="#fff" opacity=".9" transform="rotate(-24 -17 -20)"/><circle cx="20" cy="17" r="2.600" fill="#fff" opacity=".55"/>`
    + `<path d="${OPENING}" fill="url(#${id}-d)"/><path class="lid" d="M-100-60H100V48C60 34-50 34-100 48Z" fill="${hide[1]}" stroke="#08060b" stroke-width="4"/></g></g>`
    + `<rect ${FRAME} fill="url(#${id}-v)"/></g>`
}

/** The colour of its eye. */
export const eyeColor = (id: DragonId) => LOOKS[id].iris[1]

const CSS = DRAGONS.map((_, i) => `.d${i} .lid{animation-delay:${2 + i * 2.7}s}.d${i} .look{animation-delay:${i * -3.1}s}`).join("")
  + `.lid{transform:translateY(-112px);animation:blink 9s linear infinite}@keyframes blink{0%,95%,100%{transform:translateY(-112px)}96.800%,97.600%{transform:translateY(0)}}`
  + `.look{animation:look 11s ease-in-out infinite}@keyframes look{0%,30%,100%{transform:translateX(0)}36%,52%{transform:translateX(13px)}60%,82%{transform:translateX(-12px)}}`
  + `.slit{animation:slit 7s ease-in-out infinite alternate}@keyframes slit{0%,40%{transform:scaleX(1)}70%,100%{transform:scaleX(.55)}}`
  + `.fire{animation:fire 3.200s ease-in-out infinite alternate}@keyframes fire{from{opacity:.55}to{opacity:.95}}`

export function drawDragons(metrics: Metrics, format: Format): Picture {
  const { phone, width } = format
  const top = intro(format, HEADING, SENTENCE)
  const gap = (width - WIDE * 3) / 2
  const zoom = phone ? width / WIDE : 1
  let y = top.bottom + 32
  let lowest = 0
  const body = DRAGONS.map((entry, i) => {
    const x = phone ? 0 : i * (WIDE + gap)
    const measure = phone ? width : WIDE - 8
    const under = y + TALL * zoom
    const mine = metrics.sealed[entry.repo]
    const words = paragraph(x, under + 86, measure, entry.effect, { size: 17 }, 21)
    const agent = words.bottom + 28
    const svg = `<g class="d${i}" transform="translate(${n(x + (WIDE * zoom) / 2)} ${n(y + (TALL * zoom) / 2)}) scale(${n(zoom)})">${eye(entry.id, isFull(moonOf(metrics.today)))}</g>`
      + text(x, under + 34, entry.name, { size: 25.5, face: "h" })
      + text(x, under + 58, `${entry.place}${mine === undefined ? "" : ` · ${plural(mine, "commit")}`}`, { size: 15.5, color: "muted" })
      + words.svg + text(x, agent, entry.agent, { size: 17, face: "b", color: "violet" })
    lowest = Math.max(lowest, agent)
    if (phone) y = agent + 40
    return svg
  }).join("")
  return { width, height: lowest + 24, css: CSS, body: top.svg + body }
}
