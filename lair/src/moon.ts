import { readFileSync } from "node:fs"
import { join } from "node:path"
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

/** For two or three nights a month. */
export const isFull = ({ lit }: Phase) => lit > 0.985

/** The lit part of a disc centred on the origin. Its area is exactly `lit` of the whole. */
export function litPath(radius: number, { lit, waxing }: Phase): string {
  const r = n(radius)
  const side = waxing ? 1 : 0
  const bulge = n(Math.abs(1 - 2 * lit) * radius)
  return `M0-${r}A${r} ${r} 0 0 ${side} 0 ${r}A${bulge} ${r} 0 0 ${lit > 0.5 ? side : 1 - side} 0-${r}Z`
}

/** The seas you can see with the naked eye, on a disc of radius 100: the western ones are all one, the eastern ones hold hands. */
const SEAS = "M-28-62C-10-66 4-52 2-38C0-24-14-16-28-18C-34-10-40-2-36 8C-28 14-14 12-10 20C-10 30-22 30-28 28C-26 38-32 48-42 46C-52 44-54 34-52 26C-66 24-78 8-78-8C-78-24-66-36-58-42C-52-54-40-60-28-62ZM14-48C26-54 38-46 38-34C38-28 36-24 32-21C44-24 58-16 58-4C58 0 56 3 54 6C64 6 72 16 70 28C68 38 58 38 54 28C52 22 50 16 48 12C50 20 48 32 40 32C32 32 28 24 32 14C22 14 14 6 16-6C16-12 18-16 20-19C10-22 4-30 6-38C7-43 10-46 14-48ZM66-40C74-44 82-36 80-27C78-20 68-20 64-27C62-32 62-37 66-40ZM-44-76C-24-84 10-82 32-74C12-76-20-77-44-72Z"

/** Bright young craters with their rays, then the many old ones: where they are, how large, on the same disc. */
const YOUNG = [[-14, 64, 5, 46], [-26, -4, 4, 22], [-52, -8, 3, 13], [34, -56, 2.5, 11]]
const OLD = [[8, 44, 6], [24, 58, 7], [-2, 78, 5], [30, 36, 5], [-30, 74, 4], [14, 24, 4], [2, 10, 5], [40, 72, 4], [-46, 58, 4], [4, 60, 4], [52, 48, 4], [12, -74, 5], [-20, -78, 4], [-12, -66, 3], [48, -58, 4], [78, 2, 4], [74, 40, 3], [-84, 26, 3], [20, 84, 3], [-8, 36, 3], [62, 60, 3], [36, 18, 3]]

const rays = YOUNG.map(([x, y, , reach]) => Array.from({ length: 11 }, (_, i) => {
  const angle = i * 2.4
  const length = reach * (0.55 + ((i * 7) % 11) / 22)
  return `M${x} ${y}L${n(x + Math.cos(angle) * length)} ${n(y + Math.sin(angle) * length)}`
}).join("")).join("")
const dots = (list: number[][], shift: number) => list.map(([x, y, r]) => `M${n(x - r + shift)} ${n(y + shift)}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0-${r * 2} 0`).join("")

/** The full face of the moon. bake.ts makes a bitmap of it: its two filters are too slow to run again at every frame of the sky. */
export const faceOf = () => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-100 -100 200 200"><defs><radialGradient id="ground" cx=".42" cy=".38" r=".68"><stop offset="0" stop-color="#fffaf0"/><stop offset=".6" stop-color="#e9e0dc"/><stop offset="1" stop-color="#b3a5b8"/></radialGradient>`
  + `<filter id="shore" x="-.2" y="-.2" width="1.4" height="1.4"><feTurbulence type="fractalNoise" baseFrequency=".055" numOctaves="4" seed="7"/><feDisplacementMap in="SourceGraphic" scale="17" xChannelSelector="R" yChannelSelector="G"/><feGaussianBlur stdDeviation="1.300"/></filter>`
  + `<filter id="dust" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".04" numOctaves="5" seed="3"/><feColorMatrix values="0 0 0 0 .3 0 0 0 0 .25 0 0 0 0 .38 2.6 0 0 0 -1.15"/></filter>`
  + `<clipPath id="disc"><circle r="100"/></clipPath></defs><g clip-path="url(#disc)"><circle r="100" fill="url(#ground)"/>`
  + `<path fill="#6f6484" opacity=".66" filter="url(#shore)" d="${SEAS}"/><rect x="-100" y="-100" width="200" height="200" opacity=".55" filter="url(#dust)"/><path fill="none" stroke="#fffdf6" stroke-width="1.300" stroke-linecap="round" opacity=".4" d="${rays}"/>`
  + `<path fill="#6f6484" opacity=".4" d="${dots(OLD, 0)}"/><path fill="#f6efe8" opacity=".45" d="${dots(OLD, 1.4)}"/><path fill="#fffdf6" opacity=".85" d="${dots(YOUNG, 0)}"/></g></svg>`

/** Sunset on the moon is slow: the light fades over a few steps, from its darkest edge to its brightest. */
const DUSK = [6, 4, 2, 0, -2, -4, -6]

/** A moon with its seas. The dark part is never quite black: the Earth lights it too. `id` is its own in the picture. */
export function moon(x: number, y: number, radius: number, phase: Phase, id: string): string {
  const face = readFileSync(join(import.meta.dirname, "..", "scales", "moon.webp")).toString("base64")
  const light = DUSK.map((shift, step) => {
    const lit = Math.min(1, Math.max(0, phase.lit + shift / 200))
    return `<path fill="#fff" opacity="${n(1 / (DUSK.length - step))}" d="${litPath(104, { ...phase, lit })}"/>`
  }).join("")
  return `<defs><radialGradient id="halo"><stop offset=".78" stop-color="#b796e2" stop-opacity=".5"/><stop offset="1" stop-color="#b796e2" stop-opacity="0"/></radialGradient>`
    + `<image id="face" x="-100" y="-100" width="200" height="200" href="data:image/webp;base64,${face}"/>`
    + `<mask id="${id}" maskUnits="userSpaceOnUse" x="-120" y="-120" width="240" height="240">${light}</mask></defs>`
    + `<g transform="translate(${n(x)} ${n(y)}) scale(${n(radius / 100)})"><circle r="122" fill="url(#halo)" opacity="${n(0.25 + phase.lit * 0.75)}"/>`
    + `<circle r="100" fill="#1d1729"/><use href="#face" opacity=".13"/><g mask="url(#${id})"><use href="#face"/></g></g>`
}
