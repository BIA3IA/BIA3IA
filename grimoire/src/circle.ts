import { GROUPS, type Project, PROJECTS } from "../config.ts"
import { CAT_CSS, walkingCat } from "./cat.ts"
import { rune } from "./icons.ts"
import { lastYear, type Metrics, nightShare, starStep, total } from "./metrics.ts"
import { largeMoon, moonOf } from "./moon.ts"
import { type Format, measure, n, paragraph, percent, type Picture, text, thousands, wrap } from "./svg.ts"

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
const WORDS = "I'm Bianca, and the name means white mage. I build small things for my friends, bigger ones for my student association, and too many of both after midnight."

const facts = (metrics: Metrics): [string, string][] => [
  // The whole calendar, a few days more than a year, because that is the total GitHub shows on the profile.
  [thousands(total(Object.values(metrics.days))), "contributions in a year"],
  [percent(nightShare(metrics)), "commits after midnight"],
]

export const describeCircle = (metrics: Metrics) =>
  `Maga Bianca. ${WORDS} ${facts(metrics).map((fact) => fact.join(" ")).join(", ")}. A magic circle with my projects in it, a dial of my year around them, tonight's moon in the middle and a cat walking on the rim: `
  + `${PROJECTS.map((project) => project.name.replace(/\.$/, "")).join(", ")}.`

export function drawCircle(metrics: Metrics, { phone, width }: Format): Picture {
  const title = text(phone ? -2 : -4, phone ? 48 : 84, "Maga Bianca", { size: phone ? 62 : 104, face: "h" })
  const words = paragraph(0, phone ? 86 : 132, phone ? width : 500, WORDS, { size: 18, color: "muted" }, 24)
  const numbers = facts(metrics).map(([value, label], i) => {
    const x = phone ? i * 178 : 556
    const y = phone ? words.bottom + 50 : 142 + i * 48
    return text(x, y, value, { size: 38, face: "h" }) + (phone ? text(x, y + 22, label, { size: 15, color: "muted" }) : text(x + 100, y - 3, label, { size: 17, color: "muted" }))
  }).join("")

  // The circle is laid out for a desktop and shrunk on a phone, where the names are left to the list below it.
  // The cat walks outside the rim, so at nine and three o'clock it needs room at the sides too.
  const rim = 421
  const room = phone ? 66 : 46
  const scale = width / 2 / (rim + room)
  const cx = width / 2
  const cy = words.bottom + (phone ? 100 : 78) + rim * scale
  const polar = (turn: number, radius: number) => [Math.cos((turn - 0.25) * Math.PI * 2) * radius, Math.sin((turn - 0.25) * Math.PI * 2) * radius]
  const point = (turn: number, radius: number) => polar(turn, radius).map(n).join(" ")
  const ring = (radius: number, style: string, stroke: number) => `<circle class="${style}" r="${n(radius)}" stroke-width="${stroke}"/>`

  // The year goes clockwise around the rim and today is at the top.
  const year = lastYear(metrics)
  const most = Math.max(1, ...year.map((day) => day.count))
  const band = rim - 24
  const rays = year.flatMap(({ count }, i) => (count ? [`M${point(i / 365, band)}L${point(i / 365, band - 4 - 40 * Math.sqrt(count / most))}`] : [])).join("")
  const starts = year.flatMap(({ day }, i) => (day.endsWith("-01") ? [`M${point(i / 365, rim)}L${point(i / 365, band)}`] : [])).join("")
  const months = phone ? "" : year.flatMap(({ day }, i) => {
    if (!day.endsWith("-15")) return []
    const turn = (i / 365) * 360
    // Labels on the lower half are flipped so nobody has to read upside down.
    const flip = turn > 90 && turn < 270
    const [x, y] = polar(i / 365, rim - 12)
    return [`<g transform="translate(${n(x)} ${n(y)}) rotate(${n(flip ? turn + 180 : turn)})">${text(0, 5, MONTHS[Number(day.slice(5, 7)) - 1], { size: 15, color: "muted", anchor: "middle" })}</g>`]
  }).join("")

  const holes: string[] = []
  const place = (projects: Project[], orbit: number, radius: number, start: number) => {
    const spots = projects.map((project, i) => ({ project, at: polar(start + i / projects.length, orbit) }))
    const step = starStep(spots.length)
    const star = `<path class="s-line" stroke-width="${phone ? 1.4 : 0.8}" stroke-linejoin="round" d="M${spots.map((_, i) => spots[(i * step) % spots.length].at.map(n).join(" ")).join("L")}Z"/>`
    const drawn = spots.map(({ project, at: [x, y] }) => {
      if (phone) {
        holes.push(`<circle cx="${n(x)}" cy="${n(y)}" r="${radius + 4}"/>`)
        return rune(x, y, radius, project.icon)
      }
      const style = { size: 21, face: "h", anchor: "middle" } as const
      const lines = wrap(project.name, 124, style)
      const top = y - (lines.length * 21) / 2
      const wide = Math.max(...lines.map((line) => measure(line, style)))
      holes.push(`<circle cx="${n(x)}" cy="${n(top)}" r="${radius + 5}"/><rect x="${n(x - wide / 2 - 7)}" y="${n(top + radius)}" width="${n(wide + 14)}" height="${lines.length * 21 + 10}" rx="6"/>`)
      return rune(x, top, radius, project.icon) + lines.map((line, i) => text(x, top + radius + 21 + i * 21, line, style)).join("")
    }).join("")
    return { star, drawn }
  }
  const on = (which: "inner" | "outer") => GROUPS.filter((group) => group.ring === which).flatMap((group) => group.projects)
  const outer = place(on("outer"), 283, phone ? 50 : 39, 0)
  const inner = place(on("inner"), 150, phone ? 42 : 33, 0)

  const body = title + words.svg + numbers
    + `<g transform="translate(${n(cx)} ${n(cy)}) scale(${n(scale)})">`
    + ring(rim, "s-ink", phone ? 2.4 : 1.4) + ring(band, "s-line", 0.8)
    + `<path class="s-line" stroke-width="1" d="${starts}"/><path class="s-violet" stroke-width="${phone ? 2.4 : 1.8}" stroke-linecap="round" d="${rays}"/>${months}`
    + `<mask id="gaps" maskUnits="userSpaceOnUse" x="-430" y="-430" width="860" height="860"><rect x="-430" y="-430" width="860" height="860" fill="#fff"/>${holes.join("")}</mask>`
    + `<g mask="url(#gaps)">${ring(283, "s-line", 0.8)}${ring(217, "s-line", 0.6)}${ring(150, "s-line", 0.8)}${outer.star}${inner.star}</g>`
    + largeMoon(0, 0, phone ? 62 : 58, moonOf(metrics.today)) + outer.drawn + inner.drawn
    + `<g class="orbit">${walkingCat(0, -rim, phone ? 0.95 : 0.62)}</g></g>`
  const css = `${CAT_CSS}.orbit{transform:rotate(-24deg);animation:orbit 150s linear infinite}@keyframes orbit{from{transform:rotate(-24deg)}to{transform:rotate(336deg)}}`
  return { width, height: cy + rim * scale + room * scale + 4, css, body }
}
