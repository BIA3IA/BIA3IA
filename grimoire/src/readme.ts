import { GROUPS, LOGIN, ORG } from "../config.ts"
import { describeCircle, drawCircle } from "./circle.ts"
import { describeDragons, drawDragons } from "./dragons.ts"
import type { Metrics } from "./metrics.ts"
import { describeMoons, drawMoons } from "./moons.ts"
import { DESKTOP, document, escape, PHONE, type Format, type Picture } from "./svg.ts"
import { CARD_WIDTH, describeProject, drawHeading, drawProject } from "./works.ts"

type Page = { name: string; href: string; alt: string; width?: number; draw: (format: Format) => Picture }

type Pages = { circle: Page; groups: { heading: Page; projects: Page[] }[]; dragons: Page; moons: Page }

export function pages(metrics: Metrics): Pages {
  const manual = `https://github.com/${LOGIN}/${LOGIN}/tree/main/grimoire#readme`
  return {
    circle: { name: "circle", href: manual, alt: describeCircle(metrics), draw: (format) => drawCircle(metrics, format) },
    groups: GROUPS.map((group) => ({
      heading: { name: `group-${group.id}`, href: `https://github.com/${LOGIN}?tab=repositories`, alt: group.name, draw: (format) => drawHeading(group, format) },
      projects: group.projects.map((project) => ({
        name: `project-${project.repo.split("/")[1].replaceAll(/[^\w-]|_/g, "-").toLowerCase()}`,
        href: project.sealed ? manual : `https://github.com/${project.repo}`, width: CARD_WIDTH,
        alt: describeProject(project, metrics), draw: (format) => drawProject(project, metrics, format),
      })),
    })),
    dragons: { name: "dragons", href: manual, alt: describeDragons(metrics), draw: (format) => drawDragons(metrics, format) },
    moons: { name: "moons", href: `https://github.com/${ORG}`, alt: describeMoons(metrics), draw: (format) => drawMoons(metrics, format) },
  }
}

export function files(metrics: Metrics): Map<string, string> {
  const { circle, groups, dragons, moons } = pages(metrics)
  const all = [circle, ...groups.flatMap(({ heading, projects }) => [heading, ...projects]), dragons, moons]
  return new Map(all.flatMap(({ name, alt, draw }) => [
    [`${name}-light.svg`, document(draw(DESKTOP), "light", alt)],
    [`${name}-dark.svg`, document(draw(DESKTOP), "dark", alt)],
    [`${name}-phone.svg`, document(draw(PHONE), "auto", alt)],
  ] as [string, string][]))
}

/**
 * GitHub rewrites `media` on every <source> that mentions prefers-color-scheme when a reader has forced a theme, and
 * drops any other condition in it. So the phone source must not mention it (that file follows the colour scheme by
 * itself) and must come first.
 */
function picture({ name, href, alt, width }: Page): string {
  const file = (variant: string) => `./grimoire/out/${name}-${variant}.svg`
  return `<a href="${href}"><picture><source media="(max-width: 640px)" srcset="${file("phone")}">`
    + `<source media="(prefers-color-scheme: dark)" srcset="${file("dark")}">`
    + `<img src="${file("light")}" width="${width ?? "100%"}" align="top" alt="${escape(alt)}"></picture></a>`
}

export function writeReadme(metrics: Metrics): string {
  const { circle, groups, dragons, moons } = pages(metrics)
  const section = (...rows: Page[]) => `<p>${rows.map(picture).join("")}</p>`
  return `<!-- Written by grimoire/main.ts. Edit grimoire/ instead: changes made here are overwritten twice a day. -->

${[section(circle), ...groups.map(({ heading, projects }) => section(heading, ...projects)), section(dragons), section(moons)].join("\n\n<br>\n\n")}

<sub>Redrawn twice a day from my git history. <a href="./grimoire#readme">How it works</a></sub>
`
}
