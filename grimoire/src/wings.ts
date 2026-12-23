import type { DragonId } from "../config.ts"
import { flight, reveal, type Ring, travel } from "./flight.ts"
import { n } from "./svg.ts"

type Vector = [x: number, y: number]
type Flyer = {
  id: DragonId
  /** Moonlit edge, body, shadow. */
  hide: [string, string, string]
  /** Skin of the wings, from the bones to the edge. */
  skin: [string, string]
  eye: string
  /** Horns and crest, around the root of the neck. */
  crown: string
  /** The end of the tail, which points towards -x. */
  tip: string
  ring: Ring
  /** Seconds of a round, seconds of four beats of the wings, where the round starts and where it stays for who wants no motion. */
  pace: number
  beat: number
  start: number
  still: number
}

/** From the back to the front, for two dragons in the same layer. */
const FLYERS: Flyer[] = [
  {
    id: "silver", hide: ["#f0ecfa", "#8d87a6", "#403a57"], skin: ["#3f3480", "#8f78e8"], eye: "#8a63ff",
    crown: "M31-31L4-46L22-25ZM28-25L2-32L22-18ZM42-30L38-38L34-30Z", tip: "M2-2L-10-3L-34-12L-20 0L-30 8L-10 3L2 2Z",
    ring: [[-120, 262, 0.4], [80, 264, 0.4], [280, 258, 0.48], [470, 246, 0.56], [660, 240, 0.62], [840, 226, 0.6], [1000, 200, 0.5], [960, 190, 0.32], [800, 88, 0.28], [640, 64, 0.27], [500, 84, 0.27], [380, 190, 0.28], [200, 220, 0.28], [0, 240, 0.32]],
    pace: 33, beat: 4.7, start: 0.3, still: 0.28,
  },
  {
    id: "black", hide: ["#a08cae", "#3a2f42", "#120d17"], skin: ["#4a0f1c", "#b3283a"], eye: "#ff3b3f",
    crown: "M30-30C22-42 8-47-6-44C5-41 13-35 22-25ZM28-26C20-33 8-35-2-31C8-29 14-24 21-19ZM41-30L40-38L34-30ZM18-24L10-29L13-20ZM11-16L3-20L6-11Z", tip: "M2-2L-7-9L-28 0L-7 9L2 2Z",
    ring: [[1010, 150, 0.7], [860, 128, 0.86], [700, 150, 0.9], [560, 190, 0.8], [400, 222, 0.66], [210, 222, 0.56], [30, 200, 0.5], [-120, 196, 0.42], [-60, 214, 0.34], [140, 254, 0.31], [360, 262, 0.3], [560, 240, 0.31], [760, 200, 0.34], [940, 170, 0.44]],
    pace: 37, beat: 5.6, start: 0.8, still: 0.1,
  },
  {
    id: "white", hide: ["#ffffff", "#b9cbe8", "#6f86b4"], skin: ["#8fb4ea", "#dcebff"], eye: "#2f8fef",
    crown: "M31-31C24-41 12-45 0-43C9-39 15-33 23-25ZM27-22C20-26 11-27 3-23C11-21 17-17 24-14ZM40-31L37-40L33-30Z", tip: "M2-2C-8-10-18-13-30-12C-23-7-21-3-24 0C-21 3-23 8-30 13C-18 13-8 9 2 2Z",
    ring: [[-130, 236, 0.5], [60, 250, 0.5], [250, 244, 0.54], [430, 214, 0.72], [600, 160, 0.94], [760, 118, 0.94], [900, 104, 0.8], [1010, 104, 0.6], [960, 120, 0.36], [800, 220, 0.33], [600, 262, 0.32], [400, 250, 0.3], [200, 232, 0.3], [0, 226, 0.34]],
    pace: 41, beat: 6.4, start: 0.12, still: 0.3,
  },
]

const WRIST = 48
/** A wing seen from above, flat: x along the body and y along the span. The hand folds on the line at `WRIST`. */
const ARM = "M12 0C16 16 22 32 26 49L-36 49C-30 34-32 16-34 0Z"
const HAND = "M26 0C28 30 14 62-12 88C-13 72-20 62-34 62C-32 48-36 38-46 34C-40 24-38 12-36 0Z"
/** Tapered bones as start, bend, end and width: strokes break when a wing is seen from its edge. */
const BONES: Record<"arm" | "hand", [...Vector, ...Vector, ...Vector, number][]> = {
  arm: [[6, -2, 12, 18, 26, 49, 5]],
  hand: [[26, -1, 32, 34, -12, 88, 3.4], [25, 0, 18, 30, -34, 62, 2.6], [24, 0, 10, 20, -46, 34, 2.4], [23, 0, 0, 5, -36, 0, 2.2]],
}
const bone = ([x, y, bx, by, ex, ey, wide]: [...Vector, ...Vector, ...Vector, number]) => `M${n(x - wide)} ${y}Q${n(bx - wide)} ${by} ${ex} ${ey}Q${bx + wide} ${by} ${x + wide / 2} ${y - 2}Z`

/** The moment of the beat for who wants no motion. */
const STILL = 0.03
/** Four beats: three strong ones and a glide. The hand follows the arm a moment later. */
const BEATS = 4
const FRAMES = 72
const strength = (at: number) => 0.14 + 0.86 * (at < 0.66 ? 1 : (1 + Math.cos(((at - 0.66) / 0.34) * Math.PI * 2)) / 2)
const swing = (at: number, late: number) => {
  const turn = at * BEATS * Math.PI * 2 - late
  return Math.cos(turn + 0.3 * Math.sin(turn))
}

/** Where a point of the span ends up, seen from the side and a little from above. A raised hand also sweeps back. */
function spanOf(at: number, near: boolean, hand: boolean): Vector {
  const power = strength(at)
  const angle = ((hand ? 6 + 46 * power * swing(at, 0.95) : 20 + 34 * power * swing(at, 0)) * Math.PI) / 180
  const back = hand ? 0.2 + 0.25 * power * Math.max(0, Math.sin(at * BEATS * Math.PI * 2 - 2.4)) : 0
  const [across, up] = [Math.cos(angle), Math.sin(angle)]
  const side = near ? 1 : -1
  return [-0.2 * side * across - back, 0.4 * side * across - 0.95 * up]
}

const share = (at: number) => `${n(at * 100)}%`
const frames = (name: string, style: (at: number) => string) => `@keyframes ${name}{${Array.from({ length: FRAMES + 1 }, (_, i) => `${share(i / FRAMES)}{${style(i / FRAMES)}}`).join("")}}`
const matrix = ([x, y]: Vector, [dx, dy]: Vector = [0, 0]) => `transform:matrix(1,0,${x.toFixed(3)},${y.toFixed(3)},${n(dx)},${n(dy)})`

/** A wing never gets thinner than this. Seen exactly from its edge it has no inside, and browsers draw a long line instead. */
const THIN = 0.07
/** The movement of a part of a wing. When it passes through its edge it jumps from one side to the other. */
function flap(near: boolean, hand: boolean): string {
  const name = `${near ? "near" : "far"}-${hand ? "hand" : "arm"}`
  const side = (at: number) => Math.sign(spanOf(at, near, hand)[1]) || 1
  const style = (at: number, below = side(at)) => {
    const [x, y] = spanOf(at, near, hand)
    const [wristX, wristY] = spanOf(at, near, false)
    return matrix([x, below * Math.max(THIN, Math.abs(y))], hand ? [wristX * WRIST, wristY * WRIST] : undefined)
  }
  const steps = Array.from({ length: FRAMES + 1 }, (_, i) => {
    const [at, next] = [i / FRAMES, (i + 1) / FRAMES]
    const middle = (at + next) / 2
    return `${share(at)}{${style(at)}}${i < FRAMES && side(at) !== side(next) ? `${share(middle)}{${style(middle, side(at))}}${share(middle + 0.0001)}{${style(middle, side(next))}}` : ""}`
  })
  return `.${name}{${style(STILL)};animation-name:${name}}@keyframes ${name}{${steps.join("")}}`
}

/** The tail bends one piece after the other, like a whip in slow motion. */
const TAIL = [14, 11, 8.4, 6, 4.2]
const LINK = 19

const shades = ({ id, hide, skin }: Flyer) => {
  const shade = (name: string, colors: string[], turned = false) => `<linearGradient id="${id}-${name}"${turned ? ' x2="0" y2="1"' : ' x1="1" x2="0" y2=".4"'}>${colors.map((color, i) => `<stop offset="${n(i / (colors.length - 1))}" stop-color="${color}"/>`).join("")}</linearGradient>`
  return `<defs>${shade("hide", hide, true)}${shade("skin", skin)}</defs>`
}

function draw({ id, hide, crown, eye, tip }: Flyer): string {
  const wing = (side: "near" | "far") => {
    const part = (name: "arm" | "hand", skinned: string) => `<g class="${side}-${name}"><path fill="url(#${id}-skin)" d="${skinned}"/><path fill="${hide[name === "arm" ? 1 : 0]}" d="${BONES[name].map(bone).join("")}"/></g>`
    return `<g transform="translate(${side === "near" ? "0 -5" : "5 -9"})">${part("arm", ARM)}${part("hand", HAND)}</g>`
  }
  const tail = TAIL.reduceRight((rest, wide, i) => {
    const [a, b] = [wide / 2, (TAIL[i + 1] ?? 2.6) / 2]
    return `<g transform="translate(${i ? -LINK : -35} ${i ? 0 : -1}) rotate(${[-4, 5, 6, 4, -6][i]})"><g class="tail t${i}">${rest}<path fill="url(#${id}-hide)" d="M0 ${-a}L${-LINK} ${-b}A${b} ${b} 0 0 0 ${-LINK} ${b}L0 ${a}A${a} ${a} 0 0 0 0 ${-a}Z"/></g></g>`
  }, `<g transform="translate(${-LINK} 0)"><path fill="${hide[1]}" d="${tip}"/></g>`)
  return `<g class="${id}-beat"><g class="rise">`
    + `<g opacity=".72">${wing("far")}</g>${tail}`
    + `<path fill="${hide[2]}" d="M-22 2C-14 6-14 13-24 16L-42 21L-47 17L-39 15L-30 9ZM12 4C15 11 8 15 0 14L-9 17L-8 12L2 9Z"/>`
    + `<g class="nod"><path fill="url(#${id}-hide)" d="M4-11C18-13 25-27 36-36L45-19C36-11 28 0 18 6Q10 9 4 8Z"/><g transform="translate(11 -6)"><path fill="${hide[0]}" d="${crown}"/><path fill="url(#${id}-hide)" d="M22-26C31-33 38-32 42-29L56-23Q59-20 56-17L45-17L54-13Q50-9 40-12Q33-12 27-7Q19-14 22-26Z"/><path stroke="${hide[2]}" stroke-width="1.200" fill="none" d="M56-18L44-18L38-20"/><circle cx="42" cy="-24.500" r="5" fill="${eye}" opacity=".35"/><ellipse cx="42" cy="-24.500" rx="2.600" ry="1.700" fill="${eye}"/></g></g>`
    + `<path fill="url(#${id}-hide)" d="M20-10C8-15-16-13-37-7.500Q-42-1-37 5.500C-22 13 4 14 20 6Q28-2 20-10Z"/>`
    + `${wing("near")}</g></g>`
}

/** Four beats of the wings are the same for all, only slower for the bigger ones. */
const BODY = [true, false].flatMap((near) => [flap(near, false), flap(near, true)]).join("")
  + `.rise{animation-name:rise}${frames("rise", (at) => `transform:translateY(${n(6 * strength(at) * swing(at, 1.9))}px)`)}`
  + `.nod{transform-origin:14px -2px;animation-name:nod}@keyframes nod{from,50%,to{transform:rotate(-3deg)}25%,75%{transform:rotate(4deg)}}`
  + `.tail{animation-name:tail}@keyframes tail{from,50%,to{transform:rotate(-9deg)}25%,75%{transform:rotate(9deg)}}`

/**
 * An SVG paints in the order it is written, so a dragon is drawn once in each layer and only shows in the one for its size
 * of the moment. Smaller than `NEAR` is far away. With these rounds two layers are enough to keep the smaller one behind.
 */
const NEAR = 0.394
const LAYERS = ["far", "near"] as const

/** My three dragons in the sky, between `left` and `right`. */
export function flock(left: number, right: number): { drawing: string; css: string } {
  const css = FLYERS.map(({ id, ring, pace, beat, start, still }) => {
    const round = flight(ring, pace, left, right)
    return travel(`${id}-fly`, round, round.seconds * start, still)
      + LAYERS.map((layer) => reveal(`${id}-${layer}`, round, round.seconds * start, still, ({ size }) => (size < NEAR) === (layer === "far"))).join("")
      + `.${id}-beat *{animation-duration:${beat}s;animation-iteration-count:infinite;animation-timing-function:linear}.${id}-beat .tail,.${id}-beat .nod{animation-timing-function:ease-in-out}${TAIL.map((_, i) => `.${id}-beat .t${i}{animation-delay:${n((i * 0.07 - 1) * beat)}s}`).join("")}`
  }).join("")
  const layer = (name: string) => FLYERS.map((flyer) => `<g class="${flyer.id}-fly"><g class="${flyer.id}-${name}">${draw(flyer)}</g></g>`).join("")
  return { drawing: FLYERS.map(shades).join("") + LAYERS.map(layer).join(""), css: BODY + css }
}
