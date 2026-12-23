import { LOGIN } from "../config.ts"
import { describeCards, type Tile, tiles } from "./cards.ts"
import { describeDragons, drawDragons } from "./dragons.ts"
import type { Metrics } from "./metrics.ts"
import { shelf } from "./shelf.ts"
import { describeSky, drawSky, drawTable } from "./sky.ts"
import { DESKTOP, document, escape, PHONE } from "./svg.ts"

const PROFILE = `https://github.com/${LOGIN}`

/** The pictures of the page, from the sky to the cave. They touch each other, so they look like one. */
export function pictures(metrics: Metrics): Tile[] {
  return [
    { name: "sky", href: PROFILE, alt: describeSky(metrics), shares: [100, 100], draw: (format) => drawSky(metrics, format) },
    { name: "table", href: `${PROFILE}?tab=repositories`, alt: describeCards(metrics), shares: [100, 100], draw: drawTable },
    ...tiles(metrics),
    ...shelf(metrics),
    { name: "dragons", href: `${PROFILE}/${LOGIN}/tree/main/grimoire#readme`, alt: describeDragons(metrics), shares: [100, 100], draw: (format) => drawDragons(metrics, format) },
  ]
}

export function files(metrics: Metrics): Map<string, string> {
  return new Map(pictures(metrics).flatMap(({ name, alt, draw }): [string, string][] => [
    [`${name}.svg`, document(draw(DESKTOP), alt)],
    [`${name}-phone.svg`, document(draw(PHONE), alt)],
  ]))
}

/** The width of the phone source counts only on a phone, where fewer cards fit in a row. */
function picture({ name, href, alt, shares: [desktop, phone] }: Tile): string {
  const width = phone === desktop ? "" : ` width="${phone}%"`
  return `<a href="${href}"><picture><source media="(max-width: 640px)" srcset="./grimoire/out/${name}-phone.svg"${width}>`
    + `<img src="./grimoire/out/${name}.svg" width="${desktop}%" align="top" alt="${escape(alt)}"></picture></a>`
}

export function writeReadme(metrics: Metrics): string {
  return `<!-- Written by grimoire/main.ts. Edit grimoire/ instead: changes made here are overwritten twice a day. -->

<p>${pictures(metrics).map(picture).join("")}</p>

<sub>Redrawn twice a day from my git history. <a href="./grimoire#readme">How it works</a></sub>
`
}
