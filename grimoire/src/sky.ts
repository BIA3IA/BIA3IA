import { CAT_CSS, walkingCat } from "./cat.ts"
import { lastYear, type Metrics, peaks, starStep, total } from "./metrics.ts"
import { largeMoon, moon, moonOf } from "./moon.ts"
import { type Format, n, paragraph, percent, type Picture, text, thousands } from "./svg.ts"

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

const yearTotal = (metrics: Metrics) => total(lastYear(metrics).map((day) => day.commits))

export function describeSky(metrics: Metrics): string {
  return `Maga Bianca. A round star chart of my last year of public work, ${thousands(yearTotal(metrics))} commits. `
    + "Every ray is a day, under the moon of that week, and the star joins the best day of each month. Tonight's moon is in the middle, and a cat walks around the rim."
}

export function drawSky(metrics: Metrics, { phone, width }: Format): Picture {
  const year = lastYear(metrics)
  const tonight = moonOf(metrics.today)
  const title = phone
    ? text(-2, 48, "Maga Bianca", { size: 62, face: "h" })
    : text(-4, 84, "Maga", { size: 100, face: "h" }) + text(-4, 174, "Bianca", { size: 100, face: "h" })
  const words = paragraph(0, phone ? 86 : 222, phone ? width : 292,
    "Italian for white mage, and Bianca is my actual name. This is my last year of public work as a star chart. Every ray is a day, longer when I committed more, under the moon of that week.",
    { size: 18, color: "muted" }, 24)
  const facts: [string, string][] = [[thousands(yearTotal(metrics)), "commits in a year"], [percent(tonight.lit), "of the moon is lit tonight"]]
  const numbers = facts.map(([value, label], i) => {
    const x = phone ? i * 175 : 0
    const y = words.bottom + (phone ? 52 : 58 + i * 40)
    return text(x, y, value, { size: 34, face: "h" }) + (phone ? text(x, y + 22, label, { size: 15, color: "muted" }) : text(94, y - 1, label, { size: 17, color: "muted" }))
  }).join("")

  const rim = phone ? 158 : 246
  const cx = phone ? width / 2 : width - rim - 4
  const cy = phone ? words.bottom + 122 + rim : rim + 48
  const at = (share: number) => rim * share
  const inner = at(0.45)
  const outer = at(0.77)
  const angle = (index: number) => (index / year.length) * Math.PI * 2 - Math.PI / 2
  const spot = (index: number, radius: number) => [cx + Math.cos(angle(index)) * radius, cy + Math.sin(angle(index)) * radius]
  const point = (index: number, radius: number) => spot(index, radius).map(n).join(" ")
  const lines = (from: number, to: (i: number) => number, keep: (i: number) => boolean) =>
    year.flatMap((_, i) => (keep(i) ? [`M${point(i, from)}L${point(i, to(i))}`] : [])).join("")

  const most = Math.max(1, ...year.map((day) => day.commits))
  // The square root keeps ordinary days visible next to the wildest one.
  const reach = (i: number) => inner + (outer - inner) * Math.sqrt(year[i].commits / most)
  const rays = lines(inner, reach, (i) => year[i].commits > 0)
  const heads = year.flatMap(({ commits }, i) => {
    if (commits === 0) return []
    const [x, y] = spot(i, reach(i))
    return [`<circle cx="${n(x)}" cy="${n(y)}" r="${phone ? 1.2 : 1.7}"/>`]
  }).join("")
  const quiet = lines(inner, () => inner + 2.5, (i) => year[i].commits === 0)

  const scale = lines(rim - 1, () => rim - (phone ? 4 : 6), () => true)
  const starts = lines(at(0.89), () => rim, (i) => year[i].day.endsWith("-01"))
  const months = year.flatMap(({ day }, i) => {
    if (!day.endsWith("-15")) return []
    const turn = (angle(i) * 180) / Math.PI + 90
    // Labels on the lower half are flipped so nobody has to read upside down.
    const flip = turn > 90 && turn < 270
    return [`<g transform="translate(${point(i, at(0.932))}) rotate(${n(flip ? turn + 180 : turn)})">${text(0, phone ? 4 : 5, MONTHS[Number(day.slice(5, 7)) - 1], { size: phone ? 12 : 15, color: "muted", anchor: "middle" })}</g>`]
  }).join("")
  const moons = Array.from({ length: 52 }, (_, week) => {
    const index = week * 7 + 3
    const [x, y] = spot(index, at(0.835))
    return moon(x, y, phone ? 4 : 6.2, moonOf(year[index].day))
  }).join("")

  const vertices = peaks(year).map((day) => year.indexOf(day))
  const step = starStep(vertices.length)
  const star = vertices.map((_, i) => point(vertices[(i * step) % vertices.length], inner - 6))
  const tips = vertices.map((index) => {
    const [x, y] = spot(index, inner - 6)
    return `<circle cx="${n(x)}" cy="${n(y)}" r="${phone ? 1.8 : 2.6}"/>`
  }).join("")

  const ring = (radius: number, attributes: string) => `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(radius)}" ${attributes}/>`
  const body = title + words.svg + numbers
    + ring(rim, `class="s-ink" stroke-width="1.4"`) + ring(rim - (phone ? 4 : 6), `class="s-line" stroke-width=".7"`)
    + ring(at(0.89), `class="s-line" stroke-width=".7"`) + ring(at(0.78), `class="s-line" stroke-width=".7"`)
    + ring(inner, `class="s-line" stroke-width=".7"`) + ring(inner - 6, `class="s-line" stroke-width=".7"`)
    + `<path class="s-line" d="${scale}" stroke-width=".6"/><path class="s-line" d="${starts}" stroke-width=".8"/><path class="s-line" d="${quiet}" stroke-width=".7"/>`
    + `<path class="s-violet" d="${rays}" stroke-width="${phone ? 0.9 : 1.2}"/><g class="violet">${heads}</g>`
    + (star.length > 1 ? `<path class="s-line" d="M${star.join("L")}Z" stroke-width=".8" stroke-linejoin="round"/>` : "") + `<g class="ink">${tips}</g>`
    + moons + months + largeMoon(cx, cy, at(0.19), tonight)
    + `<g class="orbit">${walkingCat(cx, cy - rim, phone ? 0.36 : 0.46)}</g>`
  const css = `${CAT_CSS}.orbit{transform-origin:${n(cx)}px ${n(cy)}px;transform:rotate(-32deg);animation:orbit 120s linear infinite}@keyframes orbit{from{transform:rotate(-32deg)}to{transform:rotate(328deg)}}`
  return { width, height: cy + rim + 40, css, body }
}
