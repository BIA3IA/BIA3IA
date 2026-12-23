import { NIGHT_ENDS } from "../config.ts"
import { CAT_CSS, walkingCat } from "./cat.ts"
import { type Metrics, nightShare, total } from "./metrics.ts"
import { type Format, intro, n, percent, type Picture, text, thousands } from "./svg.ts"

const heading = (metrics: Metrics) => `${percent(nightShare(metrics))} of my commits come after midnight`

export function describeNight(metrics: Metrics): string {
  return `${heading(metrics)}. Of ${thousands(total(metrics.hours))} public commits, ${thousands(total(metrics.hours.slice(0, NIGHT_ENDS)))} `
    + `happened between midnight and ${NIGHT_ENDS} in the morning, Milan time. The hours of the day are drawn as hills, with a cat walking along the top.`
}

export function drawNight(metrics: Metrics, format: Format): Picture {
  const { phone, width } = format
  const top = intro(format, heading(metrics),
    `A day in Milan, from noon to noon. The hills rise with my commits, and the gold part goes from midnight to ${NIGHT_ENDS}. The cat keeps the same hours.`)
  const tallest = phone ? 110 : 150
  const floor = top.bottom + 74 + tallest
  const most = Math.max(1, ...metrics.hours)
  /** Hours past noon to height. Each hour's value sits at its middle, with an easing between neighbours. */
  const ridge = (time: number) => {
    const from = Math.floor(time - 0.5)
    const rest = time - 0.5 - from
    const value = (slot: number) => metrics.hours[(slot + 36) % 24]
    const ease = (1 - Math.cos(rest * Math.PI)) / 2
    return floor - 6 - (tallest - 6) * ((value(from) + (value(from + 1) - value(from)) * ease) / most)
  }
  const gap = phone ? 2.5 : 3
  const strokes = { day: "", night: "" }
  for (let x = gap / 2; x < width; x += gap) {
    const time = (x / width) * 24
    strokes[time >= 12 && time < 12 + NIGHT_ENDS ? "night" : "day"] += `M${n(x)} ${n(floor)}V${n(ridge(time))}`
  }
  const steps = 96
  const path = (from: number, to: number) => `M${Array.from({ length: steps + 1 }, (_, i) => {
    const time = from + ((to - from) * i) / steps
    return `${n((time / 24) * width)} ${n(ridge(time))}`
  }).join("L")}`
  const labels = Array.from({ length: phone ? 4 : 8 }, (_, i) => {
    const time = i * (phone ? 6 : 3)
    const hour = (time + 12) % 24
    const x = (time / 24) * width
    const lit = hour <= NIGHT_ENDS && hour % 24 < NIGHT_ENDS + 1
    return `<path class="s-line" d="M${n(x + 0.5)} ${n(floor)}v6"/>` + text(x, floor + 23, `${String(hour).padStart(2, "0")}:00`, { size: 14.5, color: lit ? "ink" : "muted", anchor: i === 0 ? undefined : "middle" })
  }).join("")
  const css = `${CAT_CSS}.stroll{offset-path:path("${path(0, 24)}");offset-rotate:0deg;offset-distance:47%;animation:stroll 70s linear infinite;animation-delay:-33s}@keyframes stroll{from{offset-distance:0%}to{offset-distance:100%}}`
  return {
    width, height: floor + 30, css,
    body: `${top.svg}<path class="s-line" stroke-width=".9" d="${strokes.day}"/><path class="s-gold" stroke-width="1.200" d="${strokes.night}"/>`
      + `<path class="s-ink" stroke-width="1.200" d="${path(0, 24)}"/><path class="s-ink" stroke-width="1.200" d="M0 ${n(floor)}H${width}"/>${labels}`
      + `<g class="stroll">${walkingCat(0, 1, phone ? 0.42 : 0.55)}</g>`,
  }
}
