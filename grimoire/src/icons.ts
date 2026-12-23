import { n } from "./svg.ts"

/** How a drawing or a piece of a card can move: it always leaves from its normal look and comes back to it. */
const MOTIONS = {
  full: "to{transform:rotate(360deg)}",
  tilt: "20%,60%{transform:rotate(-11deg)}40%,80%{transform:rotate(11deg)}",
  hop: "25%,75%{transform:translateY(-4px)}50%{transform:none}",
  dip: "25%,75%{transform:translateY(3px)}50%{transform:none}",
  ride: "30%{transform:translateX(-4px)}65%{transform:translateX(4px)}",
  type: "15%,25%{transform:translateX(-2px)}35%,45%{transform:translateX(-4px)}55%,70%{transform:translateX(-6px)}",
  blink: "20%,40%,60%{transform:none}30%,50%{transform:scaleY(.05)}",
  flip: "50%{transform:scaleX(-1)}",
  pop: "25%,75%{transform:scale(1.250)}50%{transform:none}",
  twinkle: "50%{transform:scale(.2) rotate(90deg)}",
  signal: "12%,56%{transform:none;opacity:0}12.010%,56.010%{transform:scale(.3);opacity:0}48%,95%{transform:none;opacity:1}",
  flicker: "20%,50%{opacity:.25}30%,60%{opacity:1}",
  grow: "35%{transform:scaleY(.35)}70%{transform:scaleY(1.080)}",
  fill: "35%{transform:scaleX(0)}85%{transform:none}",
  write: "from,85%,to{stroke-dasharray:1 1;stroke-dashoffset:0}35%{stroke-dasharray:1 1;stroke-dashoffset:-1}35.010%{stroke-dasharray:1 1;stroke-dashoffset:1}",
  lift: "30%,65%{transform:translateY(-5px)}",
  shine: "from{transform:translateX(0) skewX(-14deg)}50%,to{transform:translateX(240px) skewX(-14deg)}",
  wheel: "to{transform:rotate(var(--by))}",
  spark: "50%{transform:scale(.15) rotate(90deg)}",
  sway: "33%{transform:translateX(-5px)}67%{transform:translateX(5px)}",
  rock: "33%{transform:rotate(-14deg)}67%{transform:rotate(12deg)}",
  rise: "50%{transform:translateY(-6px)}",
  burn: "17%,50%,83%{transform:scaleY(1.280)}33%,67%{transform:scaleY(.82)}",
  bolt: "12%,33%,58%{opacity:1}6%,21%,46%{opacity:.1}",
  sea: "to{transform:translateX(var(--by))}",
  swing: "20%{transform:rotate(11deg)}44%{transform:rotate(-9deg)}68%{transform:rotate(6deg)}88%{transform:rotate(-3deg)}",
  bounce: "42%{transform:translateY(-4px) scale(1.350)}",
  glint: "50%{opacity:1;transform:rotate(45deg)}from,to{opacity:0;transform:scale(.2)}",
  face: "12%{transform:scaleX(0) skewY(-7deg);animation-timing-function:step-end}88%{transform:scaleX(0) skewY(7deg);animation-timing-function:ease-out}",
  back: "from,12%{transform:scaleX(0) skewY(7deg);animation-timing-function:ease-out}25%,75%{transform:none;animation-timing-function:ease-in}88%,to{transform:scaleX(0) skewY(-7deg)}",
}

/** A path that stays still, or one that moves: how, around which point, and what. */
type Part = string | [motion: keyof typeof MOTIONS, origin: string, path: string]

/** Line drawings in a box from -24 to 24, so they all share one pen. */
const ICONS: Record<string, Part[]> = {
  tesseract: [["full", "0 0", "M-19-11H11V19H-19ZM-11-19H19V11H-11ZM-19-11L-11-19M11-11L19-19M11 19L19 11M-19 19L-11 11M-8-3H3V8H-8ZM-19-11L-8-3M11-11L3-3M11 19L3 8M-19 19L-8 8"]],
  ticket: ["M-21-12H21V-5A5 5 0 0 0 21 5V12H-21V5A5 5 0 0 0-21-5ZM8-12V-8M8-4V0M8 4V8M8 11V12", ["write", "0 0", "M-13 0L-8 5L1-5"]],
  book: ["M0-4C-6-9-14-10-21-8V14C-14 12-6 13 0 18C6 13 14 12 21 14V-8C14-10 6-9 0-4ZM0-4V18M-16-2C-12-3-8-2-5 0M-16 4C-12 3-8 4-5 6M16-2C12-3 8-2 5 0M16 4C12 3 8 4 5 6", ["twinkle", "0 -15", "M0-22L1.800-16.800L7-15L1.800-13.200L0-8L-1.800-13.200L-7-15L-1.800-16.800Z"]],
  plate: ["M12 0A12 12 0 1 1-12 0A12 12 0 1 1 12 0M7 0A7 7 0 1 1-7 0A7 7 0 1 1 7 0", ["hop", "0 0", "M-20-17V19M-23-17V-9C-23-5-17-5-17-9V-17"], ["dip", "0 0", "M20 19V-17C16-14 15-6 16 3H20"]],
  gamepad: ["M-12-3H12C19-3 22 4 22 12C22 19 15 20 12 14L10 11H-10L-12 14C-15 20-22 19-22 12C-22 4-19-3-12-3ZM-12 1V8M-15.500 4.500H-8.500M9 3V3.200M14 6V6.200", ["signal", "0 -7", "M-5-9C-2-12 2-12 5-9M-9-14C-4-19 4-19 9-14M-13-19C-6-25 6-25 13-19"]],
  pin: ["M-20 14L10-10C16-15 22-8 16-3L8 3L4 1L0 8L-4 6L-8 13L-12 11L-17 18", ["pop", "-10 -14", "M-14-17L-6-9L-10-5V-22L-6-18L-14-10"]],
  path: ["M-16 17A3 3 0 1 1-22 17A3 3 0 1 1-16 17M1 2A3 3 0 1 1-5 2A3 3 0 1 1 1 2M-21-12H-9M-21-6H-14M8 12H20M8 18H15", ["write", "0 0", "M-19 17C-8 17-13 2-2 2C9 2 4-11 14-13"], ["twinkle", "17 -15", "M17-22L18.800-16.800L24-15L18.800-13.200L17-8L15.200-13.200L10-15L15.200-16.800Z"]],
  hourglass: [["full", "0 0", "M-14-21H14M-14 21H14M-11-21C-11-8-3-5-3 0C-3 5-11 8-11 21M11-21C11-8 3-5 3 0C3 5 11 8 11 21M-7-10H7M0-3V8M-7 17C-4 11 4 11 7 17"]],
  braces: ["M-11-18C-18-18-16-10-16-6C-16-2-18 0-21 0C-18 0-16 2-16 6C-16 10-18 18-11 18M11-18C18-18 16-10 16-6C16-2 18 0 21 0C18 0 16 2 16 6C16 10 18 18 11 18M-7 4C-4 10 4 10 7 4", ["blink", "0 -4.5", "M-5-6V-3M5-6V-3"]],
  reel: ["M20-1A20 20 0 1 1-20-1A20 20 0 1 1 20-1M2.500-1A2.500 2.500 0 1 1-2.500-1A2.500 2.500 0 1 1 2.500-1M0 19H22", ["full", "0 -1", "M5-12A5 5 0 1 1-5-12A5 5 0 1 1 5-12M15.500-4.400A5 5 0 1 1 5.500-4.400A5 5 0 1 1 15.500-4.400M11.500 7.900A5 5 0 1 1 1.500 7.900A5 5 0 1 1 11.500 7.900M-1.500 7.900A5 5 0 1 1-11.500 7.900A5 5 0 1 1-1.500 7.900M-5.500-4.400A5 5 0 1 1-15.500-4.400A5 5 0 1 1-5.500-4.400"]],
  coin: [["tilt", "0 5", "M16 5A16 16 0 1 1-16 5A16 16 0 1 1 16 5M-13-5C-20-9-20-17-17-22C-15-16-11-13-6-10M13-5C20-9 20-17 17-22C15-16 11-13 6-10M-8 0L-3 3M8 0L3 3M-8 10C-4 15 4 15 8 10M-4 12.500L-3 9.500L-1 13.500M4 12.500L3 9.500L1 13.500"]],
  tomb: ["M-13 18V-6C-13-24 13-24 13-6V18M-21 18H21M-18 18C-18 14-19 12-21 11M18 18C18 14 19 12 21 11", ["hop", "0 0", "M-5-7C-5-14 5-14 5-8C5-4 0-4 0 1M0 6V6.300"]],
  house: ["M-16-2V19H16V-2M-21 3L-13-5V-20L-6-12H6L13-20V-5L21 3M-4 19V9C-4 4 4 4 4 9V19M-2-1L0 1L2-1", ["blink", "0 -3.7", "M-7-4V-3.500M7-4V-3.500"]],
  bike: [["ride", "0 0", "M-4 9A9 9 0 1 1-22 9A9 9 0 1 1-4 9M22 9A9 9 0 1 1 4 9A9 9 0 1 1 22 9M-13 9L-6-7H8L0 9ZM-6-7L0 9M13 9L7-13H12M-10-11H-3M-6-7L-7.500-11"]],
  cards: ["M-6-18H14V12H-6ZM-6-12L-16-8L-6 18L10 12", ["flip", "4 0", "M4-11C11-5 9 3 4 6C-1 3-3-5 4-11ZM4-5V9"]],
  wave: ["M-14-14H14V14H-14ZM-14-8H-21M-14 0H-21M-14 8H-21M14-8H21M14 0H21M14 8H21M-7-14V-21M0-14V-21M7-14V-21M-7 14V21M0 14V21M7 14V21", ["write", "0 0", "M-10 5H-5V-5H1V5H6V-5H10"]],
  samples: ["M-22 16H22", ["grow", "0 16", "M-17 16V8M-8.500 16V-4M0 16V-13M8.500 16V1M17 16V10M-14.500 5.500A2.500 2.500 0 1 1-19.500 5.500A2.500 2.500 0 1 1-14.500 5.500M-6-6.500A2.500 2.500 0 1 1-11-6.500A2.500 2.500 0 1 1-6-6.500M2.500-15.500A2.500 2.500 0 1 1-2.500-15.500A2.500 2.500 0 1 1 2.500-15.500M11-1.500A2.500 2.500 0 1 1 6-1.500A2.500 2.500 0 1 1 11-1.500M19.500 7.500A2.500 2.500 0 1 1 14.500 7.500A2.500 2.500 0 1 1 19.500 7.500"]],
  hexagons: [["full", "0 3", "M0-19L9.500-13.500V-2.500L0 3L-9.500-2.500V-13.500ZM-9.500-2.500L0 3V14L-9.500 19.500L-19 14V3ZM9.500-2.500L19 3V14L9.500 19.500L0 14V3ZM-9.500 8.500L0-8L9.500 8.500"]],
  cookie: [["tilt", "0 0", "M3-19A19 19 0 1 0 19 3C15 5 11 3 11-1C6 1 1-4 4-9C0-11 0-16 3-19ZM-7-8V-7.700M-11 3V3.300M-2 5V5.300M-5 13V13.300M7 11V11.300M13-14V-13.700M18-8V-7.700"]],
  console: ["M-13-21H13V21H-13ZM-9-17H9V0H-9ZM-6 5V13M-10 9H-2M5 11V11.300M9 7V7.300", ["hop", "0 0", "M-5-5V-9L-3-7H1L3-9V-5C3-2-5-2-5-5"]],
  typewriter: ["M-15-2L-20 18H20L15-2M-7 14H7", ["type", "0 0", "M-9-9V-21H9V-9M-4-15H4M-18-9H18V-2H-18ZM-18-5.500H-22M18-5.500H22"], ["dip", "0 0", "M-9 4V4.300M-3 4V4.300M3 4V4.300M9 4V4.300M-11 9V9.300M-4 9V9.300M4 9V9.300M11 9V9.300"]],
  mic: ["M-7-14C-7-23 7-23 7-14V0C7 9-7 9-7 0ZM-13-2C-13 17 13 17 13-2M0 12V20M-8 20H8M-7-12H-2M-7-6H-2", ["signal", "0 -3", "M-19-9V3M19-9V3"]],
  receipt: ["M-13-21L-9-18L-4-21L0-18L4-21L9-18L13-21V21L9 18L4 21L0 18L-4 21L-9 18L-13 21Z", ["fill", "-8 0", "M-8-10H2M7-10H8M-8-3H0M7-3H8M-8 4H3M7 4H8M-8 11H8"]],
  lamp: ["M0-3V19M-9 19H9", ["flicker", "0 0", "M-7-20H7L14-3H-14Z"], ["dip", "0 0", "M7-3V5"]],
  boat: [["tilt", "0 14", "M-19 9H19C17 15 13 18 8 18H-8C-13 18-17 15-19 9ZM-1 9V-21M-1-19C8-13 13-4 14 4H-1M-5-13C-6-6-10 0-15 4H-5Z"]],
  eye: [["blink", "0 0", "M-22 0C-13-14 13-14 22 0C13 14-13 14-22 0ZM11 0A11 10.500 0 1 1-11 0A11 10.500 0 1 1 11 0M0-10C3-4 3 4 0 10C-3 4-3-4 0-10Z"]],
  window: ["M-21-16H21V17H-21ZM-21-9H21M-17-12.500V-12.300M-12-12.500V-12.300", ["tilt", "4 4", "M4-5C-6-6-10 10 2 13C8 14 12 10 12 7C4 10-1 2 4-5Z"]],
}

/** Something that moves around `origin` after `wait` seconds. `by` is how far, for the movements that ask for it. */
export const moving = (motion: keyof typeof MOTIONS, origin: string, wait: number, inner: string, { by, seconds = 2.9 }: { by?: string; seconds?: number } = {}) =>
  `<g class="alive ${motion}" style="transform-origin:${origin};--wait:${n(wait)}s;animation-duration:${seconds}s${by ? `;--by:${by}` : ""}">${inner}</g>`

export const hasIcon = (name: string) => name in ICONS

/** Seconds a movement lasts, seconds from one to the next, and how many before everything rests for good. */
const MOVE = 2.4
const EVERY = 12
const TIMES = 25

/**
 * The rules for the movements used in a picture. They are many short animations and not an endless one: between two of
 * them the browser can rest, while with endless ones the whole page took about a third more processor.
 */
export function motionCss(body: string): string {
  const used = Object.entries(MOTIONS).filter(([name]) => body.includes(`class="alive ${name}"`))
  if (!used.length) return ""
  const each = (value: (i: number) => string) => Array.from({ length: TIMES }, (_, i) => value(i)).join(",")
  return `.alive{animation-duration:${MOVE}s;animation-timing-function:ease-in-out;animation-delay:${each((i) => `calc(var(--wait) + ${i * EVERY}s)`)}}`
    + used.map(([name, frames]) => `.${name}{animation-name:${each(() => name)}}@keyframes ${name}{${frames}}`).join("")
}

/** `wait` is when it starts moving, in seconds. Without it the drawing is still. */
export function icon(name: string, size: number, wait?: number): string {
  const scale = size / 48
  const parts = ICONS[name].map((part) => {
    if (typeof part === "string") return `<path d="${part}"/>`
    const [motion, origin, path] = part
    const alive = wait === undefined ? "" : ` class="alive ${motion}" style="transform-origin:${origin.split(" ").map((value) => `${value}px`).join(" ")}"${motion === "write" ? ' pathLength="1"' : ""}`
    return `<path${alive} d="${path}"/>`
  }).join("")
  return `<g class="s-ink" transform="scale(${n(scale)})"${wait === undefined ? "" : ` style="--wait:${n(wait)}s"`} stroke-width="${n(1.5 / scale)}" stroke-linecap="round" stroke-linejoin="round">${parts}</g>`
}
