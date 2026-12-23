import { flight, type Ring, STEPS, travel, wrapped } from "./flight.ts"
import { MAGA, MAGA_CSS, MAGA_DEFS } from "./maga.ts"
import { lastYear, type Metrics, total } from "./metrics.ts"
import { moon, moonOf } from "./moon.ts"
import { fade, NIGHT, randomFrom, roundTop, star } from "./night.ts"
import { type Format, n, paragraph, type Picture, plural, text } from "./svg.ts"
import { flock } from "./wings.ts"

const WORDS = "I build small things for my friends, bigger ones for my student association, and too many after midnight."

export const describeSky = (metrics: Metrics) =>
  `Bianca. ${WORDS} ${plural(total(lastYear(metrics).map((day) => day.count)), "contribution")} in a year, each day a star. A magician and three dragons fly around tonight's moon.`

/** Where the magician flies, as x, y and size around a moon at (640, 150). She passes in front of it to the right and comes back behind it. */
const RING: Ring = [
  [-110, 236, 0.46], [70, 250, 0.48], [250, 250, 0.52], [430, 232, 0.6], [590, 165, 0.76], [740, 105, 0.74], [890, 70, 0.7], [1000, 62, 0.56],
  [960, 70, 0.42], [800, 92, 0.36], [640, 130, 0.33], [480, 180, 0.31], [330, 214, 0.29], [160, 214, 0.28], [0, 206, 0.28], [-110, 212, 0.32],
]
/** Seconds of her round if she never hurried. */
const PACE = 34
const MOON = { x: 640, y: 150, radius: 92 }

/** The magician in front of the moon and the one behind it are two drawings, and only one shows at a time. */
function flyers(left: number, right: number): { near: string; far: string; css: string } {
  const round = flight(RING, PACE, left, right)
  const { points, seconds } = round
  const start = seconds * 0.17
  const at = (i: number) => `${n((i / STEPS) * 100)}%`
  const turns = points.flatMap((point, i) => (point.face * wrapped(points, i + 1).face <= 0 ? [i + 1] : []))
  const shows = (name: string, side: number) => {
    const on = (i: number) => Number(Math.sign(wrapped(points, i).face) === side)
    return `@keyframes ${name}{0%{opacity:${on(0)}}${turns.map((i) => `${at(i)}{opacity:${on(i)}}`).join("")}}`
  }
  const css = `${MAGA_CSS}${travel("fly", round, start, 0.28)}`
    + `.near,.far{animation:near ${n(seconds)}s step-end -${n(start)}s infinite}.far{opacity:0;animation-name:far}${shows("near", 1)}${shows("far", -1)}`
    + `.dust{opacity:0;animation:dust ${n(seconds)}s linear infinite}@keyframes dust{0%{opacity:0;transform:scale(.2)}1.200%{opacity:1;transform:none}5%{opacity:.75;transform:translateY(5px) scale(.7) rotate(40deg)}11%,100%{opacity:0;transform:translateY(15px) scale(.1) rotate(90deg)}}`

  const flyer = (name: "near" | "far", side: number) => {
    // Sparks that stay where she has just been.
    const dust = points.map(({ x, y, size, face }, i) => {
      if (i % 2 || face * side < 0.35) return ""
      const [left, top] = [x - face * 112 * size, y + (71 + ((i * 37) % 23)) * size]
      return `<g transform="translate(${n(left)} ${n(top)})"><path class="dust" style="animation-delay:${n((i / STEPS - 1) * seconds - start)}s" fill="#ffe3a1" d="${star(0, 0, (2.5 + ((i * 7) % 5)) * (0.4 + size))}"/></g>`
    }).join("")
    return `${dust}<g class="${name}"><g class="fly"><g class="bob"><g transform="translate(-145 -110)">${MAGA}</g></g></g></g>`
  }
  return { near: flyer("near", 1), far: flyer("far", -1), css }
}

function pine(x: number, height: number, ground: number): string {
  const [right, left] = [[] as string[], [] as string[]]
  for (let i = 1; i <= 5; i++) {
    const [wide, y] = [height * 0.07 * i + 2, ground - height + (height * i) / 5]
    right.push(`L${n(x + wide)} ${n(y)}L${n(x + wide / 2)} ${n(y - 2)}`)
    left.unshift(`L${n(x - wide / 2)} ${n(y - 2)}L${n(x - wide)} ${n(y)}`)
  }
  return `M${x} ${n(ground - height)}${right.join("")}L${x} ${ground}${left.join("")}Z`
}

/** One star for each day of the last year, larger when I did more. */
function stars(metrics: Metrics, width: number, height: number, free: (x: number, y: number) => boolean): string {
  const random = randomFrom(11)
  const year = lastYear(metrics)
  const most = Math.max(1, ...year.map((day) => day.count))
  return year.map(({ count }) => {
    let [x, y] = [random() * width, random() * height]
    while (!free(x, y)) [x, y] = [random() * width, random() * height]
    const wait = random() * 6
    const power = Math.sqrt(count / most)
    if (power > 0.45) return `<path class="twinkle" style="animation-delay:-${n(wait)}s" fill="#fff6dc" d="${star(x, y, (0.8 + power * 2.6) * 3)}"/>`
    return `<circle cx="${n(x)}" cy="${n(y)}" r="${n(count ? 0.8 + power * 2.6 : 0.5)}" fill="#efe6ff" opacity="${n(count ? 0.55 + power * 0.45 : 0.28)}"/>`
  }).join("")
}

const TOWER = `<path d="M92 372V262L84 258V248H117V258L110 262V372ZM82 249L101 196L120 249ZM110 372V296H150V372ZM106 297L130 262L154 297ZM101 196V184L112 188L101 191Z"/>`
const WINDOWS = `<path class="window" fill="#ffc56b" d="M97 276a4 4 0 0 1 8 0V285H97ZM125 308a5 5 0 0 1 10 0V319H125Z"/>`

/** My name, a year of stars, tonight's moon and the magician. */
export function drawSky(metrics: Metrics, { phone, width }: Format): Picture {
  const height = phone ? 400 : 372
  const at = phone ? { x: 228, y: 226, radius: 62 } : MOON
  const zoom = at.radius / MOON.radius
  const [left, right] = [MOON.x - at.x / zoom, MOON.x + (width - at.x) / zoom]
  const { near, far, css } = flyers(left, right)
  const dragons = flock(left, right)

  const title = text(phone ? 14 : 16, phone ? 66 : 98, "Bianca", { size: phone ? 66 : 92, face: "h" })
  const words = paragraph(phone ? 16 : 19, phone ? 96 : 134, phone ? width - 28 : 420, WORDS, { size: 17, color: "muted" }, phone ? 21 : 23)
  const free = (x: number, y: number) => Math.hypot(x - at.x, y - at.y) > at.radius * 1.28 && (x > (phone ? width : 450) || y > words.bottom + 14)

  const random = randomFrom(5)
  const forest = (ground: number, low: number, high: number, step: number) => {
    let d = ""
    for (let x = -8; x < width + 14; x += step * (0.6 + random() * 0.8)) d += pine(Math.round(x), low + random() * (high - low), ground)
    return d
  }
  const ground = height - 372
  const sky = `<linearGradient id="sky" x2="0" y2="1"><stop stop-color="#120a2b"/><stop offset=".45" stop-color="#21154a"/><stop offset=".8" stop-color="#3c2763"/><stop offset="1" stop-color="#6a4184"/></linearGradient>`
  const around = (drawing: string) => `<g transform="translate(${n(at.x - MOON.x * zoom)} ${n(at.y - MOON.y * zoom)}) scale(${n(zoom)})">${drawing}</g>`
  const body = `<defs>${MAGA_DEFS}${sky}<clipPath id="panel"><path d="${roundTop(width, height)}"/></clipPath></defs><g clip-path="url(#panel)">`
    + `<rect width="${width}" height="${height}" fill="url(#sky)"/>${stars(metrics, width, height - 87, free)}${around(far)}${moon(at.x, at.y, at.radius, moonOf(metrics.today), "tonight")}`
    + `<g transform="translate(0 ${ground})"><path fill="#33215a" d="M0 330C120 290 210 318 330 300C470 280 560 316 680 296C750 286 810 296 846 304V372H0Z"/><path fill="#1e1437" d="${forest(350, 22, 48, 13)}M0 346H${width}V372H0Z"/>`
    + `<g fill="${NIGHT.top}"><path d="${forest(374, 20, 58, 19)}M0 364H${width}V372H0Z"/>${TOWER}</g>${WINDOWS}</g>`
    + `${around(dragons.drawing + near)}${title}${words.svg}</g>`
  return { width, height, body, css: `${css}${dragons.css}.twinkle{animation:twinkle 5s ease-in-out infinite}.window{animation:twinkle 3.400s ease-in-out infinite}@keyframes twinkle{50%{opacity:.35}}` }
}

/** The strip under the woods, where the night becomes the table of the cards. */
export function drawTable({ phone, width }: Format): Picture {
  const height = phone ? 72 : 84
  return { width, height, body: `<defs>${fade("table", NIGHT.top, NIGHT.deck)}</defs><rect width="${width}" height="${height}" fill="url(#table)"/>${text(phone ? 14 : 16, height - 20, "My tarot cards", { size: phone ? 30 : 34, face: "h" })}` }
}
