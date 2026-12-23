import { LOGIN, ORG } from "../config.ts"
import { describeCircle, drawBottom, drawTile, drawTop, ELSEWHERE, labelOf, tiles } from "./circle.ts"
import { describeDragons, drawDragons } from "./dragons.ts"
import type { Metrics } from "./metrics.ts"
import { describeMoons, drawMoons } from "./moons.ts"
import { DESKTOP, document, escape, PHONE, type Format, type Picture } from "./svg.ts"

/** `share` is the part of the page's width it takes, in hundredths. */
type Page = { name: string; href: string; alt: string; share: number; draw: (format: Format) => Picture }

/** Every section is a paragraph. The first one is made of many pictures that touch each other. */
function sections(metrics: Metrics): Page[][] {
  const circle = (name: string, href: string, alt: string, draw: Page["draw"], share = 100) => ({ name: `circle-${name}`, href, alt, share, draw })
  return [
    [
      circle("top", ELSEWHERE, describeCircle(metrics), (format) => drawTop(metrics, format)),
      ...tiles().map((tile, i) => circle(String(i + 1).padStart(2, "0"), tile.href, labelOf(tile.href), (format) => drawTile(metrics, format, tile), tile.width)),
      circle("bottom", ELSEWHERE, labelOf(ELSEWHERE), (format) => drawBottom(metrics, format)),
    ],
    [{ name: "dragons", href: `https://github.com/${LOGIN}/${LOGIN}/tree/main/grimoire#readme`, alt: describeDragons(metrics), share: 100, draw: (format) => drawDragons(metrics, format) }],
    [{ name: "moons", href: `https://github.com/${ORG}`, alt: describeMoons(metrics), share: 100, draw: (format) => drawMoons(metrics, format) }],
  ]
}

export function files(metrics: Metrics): Map<string, string> {
  return new Map(sections(metrics).flat().flatMap(({ name, alt, draw }) => [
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
function picture({ name, href, alt, share }: Page): string {
  const file = (variant: string) => `./grimoire/out/${name}-${variant}.svg`
  return `<a href="${href}"><picture><source media="(max-width: 640px)" srcset="${file("phone")}">`
    + `<source media="(prefers-color-scheme: dark)" srcset="${file("dark")}">`
    + `<img src="${file("light")}" width="${share}%" align="top" alt="${escape(alt)}"></picture></a>`
}

export function writeReadme(metrics: Metrics): string {
  return `<!-- Written by grimoire/main.ts. Edit grimoire/ instead: changes made here are overwritten twice a day. -->

${sections(metrics).map((pages) => `<p>${pages.map(picture).join("")}</p>`).join("\n\n<br>\n\n")}

<sub>Redrawn twice a day from my git history. <a href="./grimoire#readme">How it works</a></sub>
`
}
