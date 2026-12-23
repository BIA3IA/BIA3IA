import { n } from "./svg.ts"

/** Line drawings in a box from -24 to 24, so they all share one pen. */
const ICONS: Record<string, string> = {
  tesseract: "M-19-11H11V19H-19ZM-11-19H19V11H-11ZM-19-11L-11-19M11-11L19-19M11 19L19 11M-19 19L-11 11M-8-3H3V8H-8ZM-19-11L-8-3M11-11L3-3M11 19L3 8M-19 19L-8 8",
  ticket: "M-21-12H21V-5A5 5 0 0 0 21 5V12H-21V5A5 5 0 0 0-21-5ZM8-12V-8M8-4V0M8 4V8M8 11V12M-13 0L-8 5L1-5",
  book: "M0-4C-6-9-14-10-21-8V14C-14 12-6 13 0 18C6 13 14 12 21 14V-8C14-10 6-9 0-4ZM0-4V18M-16-2C-12-3-8-2-5 0M-16 4C-12 3-8 4-5 6M16-2C12-3 8-2 5 0M16 4C12 3 8 4 5 6M0-22L1.800-16.800L7-15L1.800-13.200L0-8L-1.800-13.200L-7-15L-1.800-16.800Z",
  plate: "M12 0A12 12 0 1 1-12 0A12 12 0 1 1 12 0M7 0A7 7 0 1 1-7 0A7 7 0 1 1 7 0M-20-17V19M-23-17V-9C-23-5-17-5-17-9V-17M20 19V-17C16-14 15-6 16 3H20",
  gamepad: "M-12-3H12C19-3 22 4 22 12C22 19 15 20 12 14L10 11H-10L-12 14C-15 20-22 19-22 12C-22 4-19-3-12-3ZM-12 1V8M-15.500 4.500H-8.500M9 3V3.200M14 6V6.200M-5-9C-2-12 2-12 5-9M-9-14C-4-19 4-19 9-14M-13-19C-6-25 6-25 13-19",
  pin: "M-20 14L10-10C16-15 22-8 16-3L8 3L4 1L0 8L-4 6L-8 13L-12 11L-17 18M-14-17L-6-9L-10-5V-22L-6-18L-14-10",
  path: "M-19 17C-8 17-13 2-2 2C9 2 4-11 14-13M-16 17A3 3 0 1 1-22 17A3 3 0 1 1-16 17M1 2A3 3 0 1 1-5 2A3 3 0 1 1 1 2M17-22L18.800-16.800L24-15L18.800-13.200L17-8L15.200-13.200L10-15L15.200-16.800ZM-21-12H-9M-21-6H-14M8 12H20M8 18H15",
  hourglass: "M-14-21H14M-14 21H14M-11-21C-11-8-3-5-3 0C-3 5-11 8-11 21M11-21C11-8 3-5 3 0C3 5 11 8 11 21M-7-10H7M0-3V8M-7 17C-4 11 4 11 7 17",
  braces: "M-11-18C-18-18-16-10-16-6C-16-2-18 0-21 0C-18 0-16 2-16 6C-16 10-18 18-11 18M11-18C18-18 16-10 16-6C16-2 18 0 21 0C18 0 16 2 16 6C16 10 18 18 11 18M-5-6V-3M5-6V-3M-7 4C-4 10 4 10 7 4",
  reel: "M20-1A20 20 0 1 1-20-1A20 20 0 1 1 20-1M2.500-1A2.500 2.500 0 1 1-2.500-1A2.500 2.500 0 1 1 2.500-1M5-12A5 5 0 1 1-5-12A5 5 0 1 1 5-12M15.500-4.400A5 5 0 1 1 5.500-4.400A5 5 0 1 1 15.500-4.400M11.500 7.900A5 5 0 1 1 1.500 7.900A5 5 0 1 1 11.500 7.900M-1.500 7.900A5 5 0 1 1-11.500 7.900A5 5 0 1 1-1.500 7.900M-5.500-4.400A5 5 0 1 1-15.500-4.400A5 5 0 1 1-5.500-4.400M0 19H22",
  coin: "M16 5A16 16 0 1 1-16 5A16 16 0 1 1 16 5M-13-5C-20-9-20-17-17-22C-15-16-11-13-6-10M13-5C20-9 20-17 17-22C15-16 11-13 6-10M-8 0L-3 3M8 0L3 3M-8 10C-4 15 4 15 8 10M-4 12.500L-3 9.500L-1 13.500M4 12.500L3 9.500L1 13.500",
  tomb: "M-13 18V-6C-13-24 13-24 13-6V18M-21 18H21M-5-7C-5-14 5-14 5-8C5-4 0-4 0 1M0 6V6.300M-18 18C-18 14-19 12-21 11M18 18C18 14 19 12 21 11",
  house: "M-16-2V19H16V-2M-21 3L-13-5V-20L-6-12H6L13-20V-5L21 3M-4 19V9C-4 4 4 4 4 9V19M-7-4V-3.500M7-4V-3.500M-2-1L0 1L2-1",
  bike: "M-4 9A9 9 0 1 1-22 9A9 9 0 1 1-4 9M22 9A9 9 0 1 1 4 9A9 9 0 1 1 22 9M-13 9L-6-7H8L0 9ZM-6-7L0 9M13 9L7-13H12M-10-11H-3M-6-7L-7.500-11",
  cards: "M-6-18H14V12H-6ZM-6-12L-16-8L-6 18L10 12M4-11C11-5 9 3 4 6C-1 3-3-5 4-11ZM4-5V9",
  wave: "M-14-14H14V14H-14ZM-10 5H-5V-5H1V5H6V-5H10M-14-8H-21M-14 0H-21M-14 8H-21M14-8H21M14 0H21M14 8H21M-7-14V-21M0-14V-21M7-14V-21M-7 14V21M0 14V21M7 14V21",
  samples: "M-22 16H22M-17 16V8M-8.500 16V-4M0 16V-13M8.500 16V1M17 16V10M-14.500 5.500A2.500 2.500 0 1 1-19.500 5.500A2.500 2.500 0 1 1-14.500 5.500M-6-6.500A2.500 2.500 0 1 1-11-6.500A2.500 2.500 0 1 1-6-6.500M2.500-15.500A2.500 2.500 0 1 1-2.500-15.500A2.500 2.500 0 1 1 2.500-15.500M11-1.500A2.500 2.500 0 1 1 6-1.500A2.500 2.500 0 1 1 11-1.500M19.500 7.500A2.500 2.500 0 1 1 14.500 7.500A2.500 2.500 0 1 1 19.500 7.500",
  hexagons: "M0-19L9.500-13.500V-2.500L0 3L-9.500-2.500V-13.500ZM-9.500-2.500L0 3V14L-9.500 19.500L-19 14V3ZM9.500-2.500L19 3V14L9.500 19.500L0 14V3ZM-9.500 8.500L0-8L9.500 8.500",
  cookie: "M3-19A19 19 0 1 0 19 3C15 5 11 3 11-1C6 1 1-4 4-9C0-11 0-16 3-19ZM-7-8V-7.700M-11 3V3.300M-2 5V5.300M-5 13V13.300M7 11V11.300M13-14V-13.700M18-8V-7.700",
  console: "M-13-21H13V21H-13ZM-9-17H9V0H-9ZM-6 5V13M-10 9H-2M5 11V11.300M9 7V7.300M-5-5V-9L-3-7H1L3-9V-5C3-2-5-2-5-5",
  typewriter: "M-9-9V-21H9V-9M-4-15H4M-18-9H18V-2H-18ZM-18-5.500H-22M18-5.500H22M-15-2L-20 18H20L15-2M-9 4V4.300M-3 4V4.300M3 4V4.300M9 4V4.300M-11 9V9.300M-4 9V9.300M4 9V9.300M11 9V9.300M-7 14H7",
  mic: "M-7-14C-7-23 7-23 7-14V0C7 9-7 9-7 0ZM-13-2C-13 17 13 17 13-2M0 12V20M-8 20H8M-7-12H-2M-7-6H-2M-19-9V3M19-9V3",
  receipt: "M-13-21L-9-18L-4-21L0-18L4-21L9-18L13-21V21L9 18L4 21L0 18L-4 21L-9 18L-13 21ZM-8-10H2M7-10H8M-8-3H0M7-3H8M-8 4H3M7 4H8M-8 11H8",
  lamp: "M-7-20H7L14-3H-14ZM0-3V19M-9 19H9M7-3V5",
  boat: "M-19 9H19C17 15 13 18 8 18H-8C-13 18-17 15-19 9ZM-1 9V-21M-1-19C8-13 13-4 14 4H-1M-5-13C-6-6-10 0-15 4H-5Z",
  eye: "M-22 0C-13-14 13-14 22 0C13 14-13 14-22 0ZM11 0A11 10.500 0 1 1-11 0A11 10.500 0 1 1 11 0M0-10C3-4 3 4 0 10C-3 4-3-4 0-10Z",
  window: "M-21-16H21V17H-21ZM-21-9H21M-17-12.500V-12.300M-12-12.500V-12.300M4-5C-6-6-10 10 2 13C8 14 12 10 12 7C4 10-1 2 4-5Z",
}

export const hasIcon = (name: string) => name in ICONS

export function icon(name: string, size: number, own = false): string {
  const scale = size / 48
  return `<path class="${own ? "s-own" : "s-ink"}" transform="scale(${n(scale)})" stroke-width="${n(1.5 / scale)}" stroke-linecap="round" stroke-linejoin="round" d="${ICONS[name]}"/>`
}

/**
 * The rims turn like cogs while the runes appear, one ring of the circle against the next: a whole turn when I am
 * working on the project, not at all when I left it. Then they stop, because every picture that keeps moving is drawn
 * again 60 times a second.
 */
export const RUNE_CSS = `.cog{animation:cog 1.500s ease-out backwards}.quick .cog{animation:spin 2.500s ease-out backwards}.asleep .cog{animation:none}.drawing,.cog,.quick .cog{animation-delay:inherit}.against{--way:-1}.asleep .drawing{opacity:.5}.s-own{stroke:currentColor;fill:none}@keyframes cog{from{transform:rotate(calc(-120deg*var(--way,1)))}}@keyframes spin{from{transform:rotate(calc(-360deg*var(--way,1)))}}`

/** A small magic circle with a project inside, in the text colour of whatever holds it. `own` colours the drawing too. */
export function rune(x: number, y: number, radius: number, name: string, own = false, back = false): string {
  const ticks = Array.from({ length: 24 }, (_, i) => {
    const angle = (i / 24) * Math.PI * 2
    const at = (r: number) => `${n(Math.cos(angle) * r)} ${n(Math.sin(angle) * r)}`
    return `M${at(radius - 5)}L${at(radius)}`
  }).join("")
  return `<g class="drawing" transform="translate(${n(x)} ${n(y)})"><circle class="s-own" r="${n(radius)}" stroke-width="1.3"/><circle class="s-own" r="${n(radius - 5)}" stroke-width=".6"/>`
    + `<path class="s-own cog${back ? " against" : ""}" stroke-width="1" d="${ticks}"/>${icon(name, radius * 1.08, own)}</g>`
}
