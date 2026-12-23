import { DRAGONS, type DragonId } from "../config.ts"
import type { Metrics } from "./metrics.ts"
import { type Format, intro, n, paragraph, type Picture, plural, text } from "./svg.ts"

type Figure = {
  /** Strokes through the stars, in a 260 by 220 box. Points shared by two strokes are one star. */
  strokes: string[]
  /** The body behind the strokes, barely tinted, the way old atlases print the animal under its stars. */
  body: string[]
  eyes: [number, number][]
  /** The only colour in the chart, and the reason for the dragon's name. One value per theme would break the name. */
  colour: string
}

const FIGURES: Record<DragonId, Figure> = {
  // A head in profile, jaws open, with two swept horns and a spiked neck.
  black: {
    strokes: [
      "48,208 40,178 62,176 52,144 76,146 70,112 94,114 104,88 22,52 88,56 122,68 64,8 118,34 144,56 164,58 202,72 226,82 230,96 214,102 204,114 194,102 160,106 148,116 164,132 180,118 190,136 208,130 204,146 176,156 146,150 128,166 124,208",
      "104,88 122,68", "104,88 148,116 146,150", "94,114 128,166", "144,56 160,106", "202,72 214,102",
    ],
    body: ["48,208 40,178 62,176 52,144 76,146 70,112 94,114 104,88 22,52 88,56 122,68 64,8 118,34 144,56 164,58 202,72 226,82 230,96 214,102 204,114 194,102 160,106 148,116 164,132 180,118 190,136 208,130 204,146 176,156 146,150 128,166 124,208"],
    eyes: [[170, 80]], colour: "#e5383b",
  },
  // In flight, wings up and tail curled.
  white: {
    strokes: [
      "18,92 40,72 60,64 96,46 78,72 88,92 112,104 134,102 122,54 150,6 164,40 196,18 198,54 236,48 216,84 246,96 186,118 212,136 226,164 214,190 184,198 160,188 188,184 204,164 192,146 160,142 124,140 92,122 68,96 46,104 24,104 18,92",
      "134,102 150,6", "134,102 196,18", "134,102 236,48", "134,102 246,96", "134,102 124,140", "186,118 160,142", "60,64 68,96",
      "124,140 112,164 126,176", "160,142 150,166 164,174",
    ],
    body: [
      "18,92 40,72 60,64 96,46 78,72 88,92 112,104 134,102 186,118 212,136 226,164 214,190 184,198 160,188 188,184 204,164 192,146 160,142 124,140 92,122 68,96 46,104 24,104",
      "134,102 122,54 150,6 164,40 196,18 198,54 236,48 216,84 246,96 186,118",
    ],
    eyes: [[48, 86]], colour: "#3f8cff",
  },
  // Face to face.
  silver: {
    strokes: [
      "130,54 104,64 82,34 88,6 122,56", "130,54 156,64 178,34 172,6 138,56",
      "104,64 90,82 48,62 28,26 104,64", "156,64 170,82 212,62 232,26 156,64",
      "90,82 84,108 46,112 92,130 112,160 130,190 148,160 168,130 214,112 176,108 170,82",
      "104,64 130,84 156,64", "84,108 112,116 112,160", "176,108 148,116 148,160", "130,84 112,116", "130,84 148,116", "112,160 130,170 148,160", "130,170 130,190",
    ],
    body: ["130,54 104,64 82,34 88,6 122,56", "130,54 156,64 178,34 172,6 138,56", "104,64 90,82 84,108 92,130 112,160 130,190 148,160 168,130 176,108 170,82 156,64 130,84", "104,64 90,82 48,62 28,26", "156,64 170,82 212,62 232,26", "84,108 46,112 92,130", "176,108 214,112 168,130"],
    eyes: [[107, 93], [153, 93]], colour: "#6b5cff",
  },
}

const HEADING = "My machines are three dragons"
const SENTENCE = "They are named after Yu-Gi-Oh! cards, and each has a magician, the coding agent that works on it. All three are written down in private repositories, so I can rebuild them. "

/** More stars than this would hide the dragon, so each one starts to stand for more commits. */
const MOST_STARS = 300
const perStar = ({ sealed }: Metrics) => Math.max(1, Math.ceil(Math.max(...DRAGONS.map(({ repo }) => sealed[repo] ?? 0)) / MOST_STARS))
const sentence = (metrics: Metrics) => SENTENCE + (perStar(metrics) === 1 ? "Every small star is a commit there." : `Every small star is ${perStar(metrics)} commits there.`)

export function describeDragons(metrics: Metrics): string {
  const { sealed } = metrics
  return `${HEADING}. ${sentence(metrics)} ${DRAGONS.map((entry) => `${entry.name}, ${entry.place.toLowerCase()}${sealed[entry.repo] === undefined ? "" : `, ${plural(sealed[entry.repo], "commit")}`}. ${entry.effect} Its magician is ${entry.agent}.`).join(" ")}`
}

/** Always the same sky for the same dragon: a new commit adds a star and moves none. */
function* scatter(seed: number): Generator<number> {
  let state = seed
  while (true) {
    state = (state * 48_271) % 2_147_483_647
    yield state / 2_147_483_647
  }
}

const glint = (x: number, y: number, r: number) => `M${n(x)} ${n(y - r)}L${n(x + r * 0.16)} ${n(y - r * 0.16)}L${n(x + r)} ${n(y)}L${n(x + r * 0.16)} ${n(y + r * 0.16)}L${n(x)} ${n(y + r)}L${n(x - r * 0.16)} ${n(y + r * 0.16)}L${n(x - r)} ${n(y)}L${n(x - r * 0.16)} ${n(y - r * 0.16)}Z`

function constellation(id: DragonId, count: number, seed: number, wide: number): string {
  const { strokes, body, eyes, colour } = FIGURES[id]
  const stars = [...new Set(strokes.flatMap((stroke) => stroke.split(" ")))].map((star) => star.split(",").map(Number))
  const random = scatter(seed)
  const next = () => random.next().value as number
  const occupied = [...stars, ...eyes]
  const small: string[] = []
  const margin = (wide - 260) / 2
  for (let tries = 0; small.length < count && tries < 20_000; tries++) {
    const [x, y, size] = [10 - margin + next() * (wide - 20), next() * 212, next()]
    if (occupied.some(([a, b]) => Math.hypot(a - x, b - y) < 9)) continue
    small.push(`<circle cx="${n(x)}" cy="${n(y)}" r="${n(0.7 + size * 0.7)}"/>`)
  }
  const trace = (stroke: string) => `M${stroke.replaceAll(" ", "L").replaceAll(",", " ")}`
  return `<g class="muted">${small.join("")}</g><path class="faint" opacity=".75" d="${body.map((part) => `${trace(part)}Z`).join("")}"/>`
    + `<path class="s-line" stroke-width=".9" stroke-linejoin="round" d="${strokes.map(trace).join("")}"/>`
    + `<g class="ink">${stars.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${[2.6, 1.7, 2.1][i % 3]}"/>`).join("")}</g>`
    + eyes.map(([x, y]) => `<g class="gaze" fill="${colour}"><circle cx="${x}" cy="${y}" r="3.600"/><path d="${glint(x, y, 13)}"/></g>`).join("")
}

/** The double border of an old star atlas, with its scale. */
function frame(y: number, width: number, height: number): string {
  const ticks = Array.from({ length: Math.floor(width / 10) }, (_, i) => `M${i * 10 + 5} ${n(y)}v5M${i * 10 + 5} ${n(y + height)}v-5`).join("")
    + Array.from({ length: Math.floor(height / 10) }, (_, i) => `M0 ${n(y + i * 10 + 5)}h5M${width} ${n(y + i * 10 + 5)}h-5`).join("")
  return `<rect class="s-ink" x=".7" y="${n(y)}" width="${n(width - 1.4)}" height="${n(height)}" stroke-width="1.2"/>`
    + `<rect class="s-line" x="5.500" y="${n(y + 5)}" width="${n(width - 11)}" height="${n(height - 10)}" stroke-width=".7"/><path class="s-line" stroke-width=".6" d="${ticks}"/>`
}

export function drawDragons(metrics: Metrics, format: Format): Picture {
  const { sealed } = metrics
  const { phone, width } = format
  const top = intro(format, HEADING, sentence(metrics))
  const start = top.bottom + 32
  const plate = 270
  const column = phone ? width : width / 3
  let y = start
  let bottom = y
  let body = phone ? "" : frame(start, width, plate)
  DRAGONS.forEach((entry, i) => {
    const x = phone ? 0 : i * column
    const commits = sealed[entry.repo]
    if (phone) body += frame(y, width, plate)
    else if (i > 0) body += `<path class="s-line" stroke-width=".7" d="M${n(x)} ${n(y + 5)}V${n(y + plate - 5)}"/>`
    body += `<g transform="translate(${n(x + (column - 260) / 2)} ${n(y + 28)})">${constellation(entry.id, Math.ceil((commits ?? 0) / perStar(metrics)), 1009 + i * 7919, column - 12)}</g>`
    const left = phone ? 0 : x + (i === 0 ? 0 : 8)
    const measure = phone ? width : column - 22
    const under = y + plate
    const effect = paragraph(left, under + 80, measure, entry.effect, { size: 16 }, 20)
    body += text(left, under + 33, entry.name, { size: phone ? 28 : 25, face: "h" })
      + text(left, under + 55, [entry.place, commits === undefined ? "" : plural(commits, "commit")].filter(Boolean).join(", "), { size: 15.5, color: "muted" })
      + effect.svg + text(left, effect.bottom + 25, entry.agent, { size: 15.5, face: "b" })
    bottom = Math.max(bottom, effect.bottom + 25)
    if (phone) y = bottom + 34
  })
  const css = `.gaze{animation:gaze 5s ease-in-out infinite alternate}@keyframes gaze{from{opacity:1}to{opacity:.6}}`
  return { width, height: bottom + 10, css, body: top.svg + body }
}
