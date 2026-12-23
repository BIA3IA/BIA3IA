import { LOGIN, ORG, WORKS } from "../config.ts"
import { describeDragons, drawDragons } from "./dragons.ts"
import type { Metrics } from "./metrics.ts"
import { describeMoons, drawMoons } from "./moons.ts"
import { describeNight, drawNight } from "./night.ts"
import { describeSky, drawSky } from "./sky.ts"
import { DESKTOP, document, escape, PHONE, type Format, type Picture } from "./svg.ts"
import { describeClosed, describeOpen, describeWork, drawClosed, drawOpen, drawWork } from "./works.ts"

type Page = { name: string; href: string; alt: string; draw: (format: Format) => Picture }

export function pages(metrics: Metrics): Record<"sky" | "open" | "closed" | "dragons" | "night" | "moons", Page> & { works: Page[] } {
  const manual = `https://github.com/${LOGIN}/${LOGIN}/tree/main/grimoire#readme`
  return {
    sky: { name: "sky", href: manual, alt: describeSky(metrics), draw: (format) => drawSky(metrics, format) },
    open: { name: "open", href: `https://github.com/${LOGIN}?tab=repositories`, alt: describeOpen(), draw: (format) => drawOpen(metrics, format) },
    works: WORKS.map((work) => ({
      name: `work-${work.repo.split("/")[1].replaceAll("_", "-")}`, href: `https://github.com/${work.repo}`,
      alt: describeWork(work, metrics), draw: (format) => drawWork(work, metrics, format),
    })),
    closed: { name: "closed", href: manual, alt: describeClosed(metrics), draw: (format) => drawClosed(metrics, format) },
    dragons: { name: "dragons", href: manual, alt: describeDragons(metrics), draw: (format) => drawDragons(metrics, format) },
    night: { name: "night", href: manual, alt: describeNight(metrics), draw: (format) => drawNight(metrics, format) },
    moons: { name: "moons", href: `https://github.com/${ORG}`, alt: describeMoons(metrics), draw: (format) => drawMoons(metrics, format) },
  }
}

export function files(metrics: Metrics): Map<string, string> {
  const { works, ...sections } = pages(metrics)
  const all = [...Object.values(sections) as Page[], ...works]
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
function picture({ name, href, alt }: Page): string {
  const file = (variant: string) => `./grimoire/out/${name}-${variant}.svg`
  return `<a href="${href}"><picture><source media="(max-width: 640px)" srcset="${file("phone")}">`
    + `<source media="(prefers-color-scheme: dark)" srcset="${file("dark")}">`
    + `<img src="${file("light")}" width="100%" align="top" alt="${escape(alt)}"></picture></a>`
}

export function writeReadme(metrics: Metrics): string {
  const { sky, open, works, closed, dragons, night, moons } = pages(metrics)
  const section = (...rows: Page[]) => `<p>${rows.map(picture).join("")}</p>`
  return `<!-- Written by grimoire/main.ts. Edit grimoire/ instead: changes made here are overwritten twice a day. -->

${[section(sky), section(open, ...works), section(closed), section(dragons), section(night), section(moons)].join("\n\n<br>\n\n")}

<sub>Redrawn twice a day from my git history. <a href="./grimoire#readme">How it works</a></sub>
`
}
