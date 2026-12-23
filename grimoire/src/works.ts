import { SEALED, WORKS } from "../config.ts"
import type { Metrics } from "./metrics.ts"
import { type Format, intro, n, paragraph, type Picture, plural, text } from "./svg.ts"

export type Work = (typeof WORKS)[number]

const OPEN = "The seal beside each project comes from its own history, with a ray for every hour I committed at. Midnight is at the top."
const CLOSED = "Private for now, so their seals stay blank and there is nothing to click."

export const describeOpen = () => `Open pages. ${OPEN}`
export const drawOpen = (_: Metrics, format: Format): Picture => {
  const top = intro(format, "Open pages", OPEN)
  return { width: format.width, height: top.bottom + 26, body: top.svg }
}

/** Hours as rays, and a line through the tips of the ones in use. */
function seal(x: number, y: number, radius: number, hours?: number[]): string {
  const ring = (r: number, width: number) => `<circle class="s-line" r="${n(r)}" stroke-width="${width}"/>`
  const point = (hour: number, r: number) => {
    const angle = (hour / 24) * Math.PI * 2 - Math.PI / 2
    return `${n(Math.cos(angle) * r)} ${n(Math.sin(angle) * r)}`
  }
  const ticks = Array.from({ length: 24 }, (_, hour) => `M${point(hour, radius)}L${point(hour, radius - (hour % 6 === 0 ? 5 : 2.5))}`).join("")
  let inside = ""
  if (hours) {
    const most = Math.max(1, ...hours)
    const core = radius * 0.2
    const used = hours.flatMap((commits, hour) => (commits ? [{ hour, tip: core + (radius * 0.8 - core) * Math.sqrt(commits / most) }] : []))
    inside = `<path class="s-violet" stroke-width="1.3" d="${used.map(({ hour, tip }) => `M${point(hour, core)}L${point(hour, tip)}`).join("")}"/>`
      + (used.length > 2 ? `<path class="s-violet" stroke-width=".7" stroke-linejoin="round" d="M${used.map(({ hour, tip }) => point(hour, tip)).join("L")}Z"/>` : "")
      + `<g class="violet">${used.map(({ hour, tip }) => `<circle cx="${point(hour, tip).replace(" ", `" cy="`)}" r="1.700"/>`).join("")}</g>` + ring(core, 0.7)
  }
  return `<g transform="translate(${n(x)} ${n(y)})">${ring(radius, 1)}<path class="s-line" stroke-width=".7" d="${ticks}"/>${inside}</g>`
}

type Row = { name: string; effect: string; commits?: number; note?: string; hours?: number[] }

/** One line of the index, `y` is its top rule. */
function row(y: number, { name, effect, commits, note, hours }: Row, { phone, width }: Format): { svg: string; bottom: number } {
  const rule = `<path class="s-faint" d="M0 ${n(y + 0.5)}H${width}"/>`
  const amount = commits === undefined ? "" : plural(commits, "commit")
  if (phone) {
    const words = paragraph(82, y + 60, width - 82, effect, { size: 16 }, 20)
    const foot = words.bottom + 23
    return {
      svg: rule + seal(32, y + 50, 30, hours) + text(82, y + 35, name, { size: 27, face: "h" }) + words.svg
        + text(82, foot, [amount, note].filter(Boolean).join(", "), { size: 14.5, color: "muted" }),
      bottom: foot + 18,
    }
  }
  const words = paragraph(340, y + 41, 364, effect, { size: 17 }, 21)
  return {
    svg: rule + seal(39, y + 48, 36, hours) + text(100, y + 57, name, { size: 31, face: "h" }) + words.svg
      + text(width, y + 41, amount, { size: 17, anchor: "end" }) + (note ? text(width, y + 62, note, { size: 15, color: "muted", anchor: "end" }) : ""),
    bottom: Math.max(y + 97, words.bottom + 18),
  }
}

const dated = (day: string) => new Date(`${day}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" })

export function describeWork(work: Work, { repos }: Metrics): string {
  const repo = repos[work.repo]
  return `${work.name.replace(/\.$/, "")}. ${work.effect} ${plural(repo?.commits ?? 0, "commit")}${repo ? `, the last on ${dated(repo.last)}` : ""}.`
}

export function drawWork(work: Work, { repos }: Metrics, format: Format): Picture {
  const repo = repos[work.repo]
  const { svg, bottom } = row(0, { ...work, commits: repo?.commits ?? 0, note: repo && dated(repo.last), hours: repo?.hours ?? [] }, format)
  return { width: format.width, height: bottom, body: svg }
}

export function describeClosed({ sealed }: Metrics): string {
  return `Sealed pages. ${CLOSED} ${SEALED.map(({ repo, name, effect }) => `${name}${sealed[repo] === undefined ? "" : `, ${plural(sealed[repo], "commit")}`}. ${effect}`).join(" ")}`
}

export function drawClosed({ sealed }: Metrics, format: Format): Picture {
  const top = intro(format, "Sealed pages", CLOSED)
  let y = top.bottom + 26
  let body = top.svg
  for (const page of SEALED) {
    const { svg, bottom } = row(y, { ...page, commits: sealed[page.repo] }, format)
    body += svg
    y = bottom
  }
  return { width: format.width, height: y, body }
}
