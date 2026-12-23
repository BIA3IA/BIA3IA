import { lastYear, type Metrics, total } from "./metrics.ts"
import { moon, moonOf } from "./moon.ts"
import { fade, NIGHT, randomFrom, roundTop, star } from "./night.ts"
import { type Format, n, paragraph, type Picture, plural, text } from "./svg.ts"
import { flock } from "./wings.ts"

const WORDS = "I build small things for my friends, bigger ones for my student association, and too many after midnight."

export const describeSky = (metrics: Metrics) =>
  `Bianca. ${WORDS} ${plural(total(lastYear(metrics).map((day) => day.count)), "contribution")} in a year, each day a star. Three dragons fly around tonight's moon.`

const MOON = { x: 640, y: 150, radius: 92 }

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

/** My name, a year of stars, tonight's moon and my dragons. */
export function drawSky(metrics: Metrics, { phone, width }: Format): Picture {
  const height = phone ? 400 : 372
  const at = phone ? { x: 228, y: 226, radius: 62 } : MOON
  const zoom = at.radius / MOON.radius
  const [left, right] = [MOON.x - at.x / zoom, MOON.x + (width - at.x) / zoom]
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
  const body = `<defs>${sky}<clipPath id="panel"><path d="${roundTop(width, height)}"/></clipPath></defs><g clip-path="url(#panel)">`
    + `<rect width="${width}" height="${height}" fill="url(#sky)"/>${stars(metrics, width, height - 87, free)}${moon(at.x, at.y, at.radius, moonOf(metrics.today), "tonight")}`
    + `<g transform="translate(0 ${ground})"><path fill="#33215a" d="M0 330C120 290 210 318 330 300C470 280 560 316 680 296C750 286 810 296 846 304V372H0Z"/><path fill="#1e1437" d="${forest(350, 22, 48, 13)}M0 346H${width}V372H0Z"/>`
    + `<g fill="${NIGHT.top}"><path d="${forest(374, 20, 58, 19)}M0 364H${width}V372H0Z"/>${TOWER}</g>${WINDOWS}</g>`
    + `<g transform="translate(${n(at.x - MOON.x * zoom)} ${n(at.y - MOON.y * zoom)}) scale(${n(zoom)})">${dragons.drawing}</g>${title}${words.svg}</g>`
  return { width, height, body, css: `${dragons.css}.twinkle{animation:twinkle 5s ease-in-out infinite}.window{animation:twinkle 3.400s ease-in-out infinite}@keyframes twinkle{50%{opacity:.35}}` }
}

/** The strip under the woods, where the night becomes the table of the cards. */
export function drawTable({ phone, width }: Format): Picture {
  const height = phone ? 72 : 84
  return { width, height, body: `<defs>${fade("table", NIGHT.top, NIGHT.deck)}</defs><rect width="${width}" height="${height}" fill="url(#table)"/>${text(phone ? 14 : 16, height - 20, "My tarot cards", { size: phone ? 30 : 34, face: "h" })}` }
}
