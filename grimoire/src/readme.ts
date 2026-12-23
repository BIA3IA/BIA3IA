import { LOGIN } from "../config.ts"
import { describeCards, type Tile, tiles } from "./cards.ts"
import { describeDragons, drawDragons } from "./dragons.ts"
import type { Metrics } from "./metrics.ts"
import { shelf } from "./shelf.ts"
import { describeSky, drawSky, drawTable } from "./sky.ts"
import { DESKTOP, document, escape, PHONE } from "./svg.ts"

const PROFILE = `https://github.com/${LOGIN}`

/** `paper` pictures change colours with the theme. The others are always night. */
type Page = Tile & { paper?: boolean }

/** Every section is a paragraph of pictures that touch each other. */
export function sections(metrics: Metrics): Page[][] {
  return [
    [
      { name: "sky", href: PROFILE, alt: describeSky(metrics), shares: [100, 100], draw: (format) => drawSky(metrics, format) },
      { name: "table", href: `${PROFILE}?tab=repositories`, alt: describeCards(metrics), shares: [100, 100], draw: drawTable },
      ...tiles(metrics),
    ],
    [{ name: "dragons", href: `${PROFILE}/${LOGIN}/tree/main/grimoire#readme`, alt: describeDragons(metrics), shares: [100, 100], draw: (format) => drawDragons(metrics, format), paper: true }],
    shelf(metrics),
  ]
}

export function files(metrics: Metrics): Map<string, string> {
  return new Map(sections(metrics).flat().flatMap(({ name, alt, draw, paper }): [string, string][] => paper ? [
    [`${name}-light.svg`, document(draw(DESKTOP), "light", alt)],
    [`${name}-dark.svg`, document(draw(DESKTOP), "dark", alt)],
    [`${name}-phone.svg`, document(draw(PHONE), "auto", alt)],
  ] : [
    [`${name}.svg`, document(draw(DESKTOP), "dark", alt)],
    [`${name}-phone.svg`, document(draw(PHONE), "dark", alt)],
  ]))
}

/**
 * GitHub rewrites `media` on every <source> that mentions prefers-color-scheme when a reader has forced a theme, and
 * drops any other condition in it. So the phone source must not mention it (that file follows the colour scheme by
 * itself) and must come first. Its width counts only on a phone, where fewer cards fit in a row.
 */
function picture({ name, href, alt, shares: [desktop, phone], paper }: Page): string {
  const file = (variant: string) => `./grimoire/out/${name}${variant}.svg`
  const width = phone === desktop ? "" : ` width="${phone}%"`
  return `<a href="${href}"><picture><source media="(max-width: 640px)" srcset="${file("-phone")}"${width}>`
    + (paper ? `<source media="(prefers-color-scheme: dark)" srcset="${file("-dark")}">` : "")
    + `<img src="${file(paper ? "-light" : "")}" width="${desktop}%" align="top" alt="${escape(alt)}"></picture></a>`
}

export function writeReadme(metrics: Metrics): string {
  return `<!-- Written by grimoire/main.ts. Edit grimoire/ instead: changes made here are overwritten twice a day. -->

${sections(metrics).map((pages) => `<p>${pages.map(picture).join("")}</p>`).join("\n\n<br>\n\n")}

<sub>Redrawn twice a day from my git history. <a href="./grimoire#readme">How it works</a></sub>
`
}
