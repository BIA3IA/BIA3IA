import { GROUPS, type Project } from "../config.ts"
import { rune } from "./icons.ts"
import type { Metrics } from "./metrics.ts"
import { type Format, n, paragraph, type Picture, plural, text } from "./svg.ts"

/** Two of these fit side by side. GitHub's column is 846 wide, but 831 in a 1280 window with a scrollbar. */
export const CARD_WIDTH = 400

const commits = ({ repo, sealed }: Project, metrics: Metrics) => (sealed ? metrics.sealed[repo] : metrics.repos[repo])
const note = (project: Project, metrics: Metrics) => {
  const mine = commits(project, metrics)
  return [project.event, mine === undefined ? undefined : plural(mine, "commit")].filter(Boolean).join(" · ")
}

export const describeProject = (project: Project, metrics: Metrics) =>
  `${project.name.replace(/[.?]$/, "")}. ${project.effect} ${note(project, metrics)}`.trim()

export function drawProject(project: Project, metrics: Metrics, { phone, width }: Format): Picture {
  const wide = phone ? width : CARD_WIDTH
  const words = paragraph(94, 62, wide - 94 - (phone ? 0 : 20), project.effect, { size: 16.5 }, 20)
  return {
    width: wide, height: phone ? words.bottom + 46 : 138,
    body: rune(41, 50, 38, project.icon) + text(94, 36, project.name, { size: 27, face: "h" }) + words.svg
      + text(94, words.bottom + 21, note(project, metrics), { size: 14.5, color: "muted" }),
  }
}

export const drawHeading = ({ name }: (typeof GROUPS)[number], { width }: Format): Picture => ({
  width, height: 62, body: text(0, 34, name, { size: 35, face: "h" }) + `<path class="s-faint" d="M0 ${n(50.5)}H${width}"/>`,
})
