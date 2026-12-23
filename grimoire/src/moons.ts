import { MOONS, ORG } from "../config.ts"
import type { Metrics } from "./metrics.ts"
import { moon } from "./moon.ts"
import { type Format, intro, measure, percent, type Picture, text, thousands } from "./svg.ts"

const sum = ({ guild }: Metrics, key: "mine" | "total") => guild.reduce((all, repo) => all + repo[key], 0)
const heading = (metrics: Metrics) => `${percent(sum(metrics, "mine") / Math.max(1, sum(metrics, "total")))} of PoliNetwork's pull requests are mine`
const shown = ({ guild }: Metrics) => guild.filter((repo) => repo.mine > 0).slice(0, MOONS)
const shortName = (repo: string) => repo.slice(ORG.length + 1)

export function describeMoons(metrics: Metrics): string {
  return `${heading(metrics)}: ${thousands(sum(metrics, "mine"))} of the ${thousands(sum(metrics, "total"))} merged in its public repositories. `
    + `${shown(metrics).map(({ repo, mine, total }) => `${shortName(repo)} ${percent(mine / total)}`).join(", ")}.`
}

export function drawMoons(metrics: Metrics, format: Format): Picture {
  const { phone, width } = format
  const top = intro(format, heading(metrics),
    `PoliNetwork is the student association I build software with at Politecnico di Milano. Its public repositories merged ${thousands(sum(metrics, "total"))} pull requests, ${thousands(sum(metrics, "mine"))} of them mine. The lit part of each moon is my share of one repository.`)
  const columns = phone ? 3 : MOONS
  const radius = phone ? 42 : 50
  // On a desktop the first and last moon touch the margins of the page.
  const step = phone ? width / columns : (width - radius * 2 - 2) / (columns - 1)
  const first = phone ? step / 2 : radius + 1
  const rowHeight = radius * 2 + 82
  const list = shown(metrics)
  const body = list.map(({ repo, mine, total }, i) => {
    const x = first + (i % columns) * step
    const y = top.bottom + 34 + radius + Math.floor(i / columns) * rowHeight
    const name = shortName(repo)
    const size = Math.min(17, (17 * (phone ? step - 6 : radius * 2)) / measure(name, { size: 17, face: "b" }))
    return moon(x, y, radius, { lit: Math.min(1, mine / Math.max(1, total)), waxing: true })
      + text(x, y + radius + 28, name, { size: Math.round(size * 10) / 10, face: "b", anchor: "middle" })
      + text(x, y + radius + 48, `${thousands(mine)} of ${thousands(total)}`, { size: 15.5, color: "muted", anchor: "middle" })
  }).join("")
  return { width, height: top.bottom + 34 + Math.ceil(list.length / columns) * rowHeight - 20, body: top.svg + body }
}
