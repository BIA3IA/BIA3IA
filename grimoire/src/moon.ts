import { n } from "./svg.ts"

export type Phase = {
  /** Lit share of the disc, from 0 to 1. */
  lit: number
  waxing: boolean
}

/** The moon at 21:00 UTC of a day, from the largest terms of Meeus, Astronomical Algorithms, chapter 48. */
export function moonOf(day: string): Phase {
  const t = (Date.parse(`${day}T21:00:00Z`) / 86_400_000 + 2_440_587.5 - 2_451_545) / 36_525
  const radians = (degrees: number) => (degrees * Math.PI) / 180
  const elongation = 297.8501921 + 445_267.1114034 * t
  const D = radians(elongation)
  const sun = radians(357.5291092 + 35_999.0502909 * t)
  const moon = radians(134.9633964 + 477_198.8675055 * t)
  const ahead = elongation + 6.289 * Math.sin(moon) - 2.1 * Math.sin(sun) + 1.274 * Math.sin(2 * D - moon)
    + 0.658 * Math.sin(2 * D) + 0.214 * Math.sin(2 * moon) + 0.11 * Math.sin(D)
  const turn = ((ahead % 360) + 360) % 360
  return { lit: (1 - Math.cos(radians(turn))) / 2, waxing: turn < 180 }
}

/** The lit part of a disc centred on the origin. Its area is exactly `lit` of the whole. */
export function litPath(radius: number, { lit, waxing }: Phase): string {
  const r = n(radius)
  const side = waxing ? 1 : 0
  const bulge = n(Math.abs(1 - 2 * lit) * radius)
  return `M0-${r}A${r} ${r} 0 0 ${side} 0 ${r}A${bulge} ${r} 0 0 ${lit > 0.5 ? side : 1 - side} 0-${r}Z`
}

/** The seas you can see with the naked eye, on a disc of radius 100. */
const SEAS = "M-52-38C-40-62-10-62-4-42C0-26-16-12-34-12C-50-12-60-22-52-38ZM6-40C16-54 36-48 36-32C36-20 20-14 10-20C2-26 0-32 6-40ZM30-14C44-22 60-12 56 4C52 16 36 14 28 6C22-2 22-10 30-14ZM62-34C70-42 80-34 78-26C74-18 64-18 60-24ZM-84-6C-76-20-58-10-50 2C-42 16-48 34-60 34C-76 32-90 12-84-6ZM-34 30C-24 22-8 28-10 40C-14 52-32 52-38 44ZM56 18C66 14 74 22 70 32C64 38 54 32 54 26Z"

/** A moon with its seas, for when it is drawn large. */
export function largeMoon(x: number, y: number, radius: number, phase: Phase): string {
  return `${moon(x, y, radius, phase)}<g transform="translate(${n(x)} ${n(y)})"><clipPath id="lit"><path d="${litPath(radius, phase)}"/></clipPath>`
    + `<g clip-path="url(#lit)"><path class="night" opacity=".17" transform="scale(${n(radius / 100)})" d="${SEAS}"/></g></g>`
}

export function moon(x: number, y: number, radius: number, phase: Phase): string {
  return `<g transform="translate(${n(x)} ${n(y)})"><circle class="night" r="${n(radius)}"/>`
    + `<path class="moon" d="${litPath(radius, phase)}"/><circle class="s-line" r="${n(radius)}" stroke-width="${radius > 20 ? 1 : 0.7}"/></g>`
}
