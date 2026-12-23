import { n } from "./svg.ts"

/** What the pictures of the night have in common. They keep the same colours on a light page and on a dark one. */
export const NIGHT = { top: "#07050d", deck: "#1c1338", wall: "#38245e" }

/** A four-pointed star. */
export const star = (x: number, y: number, size: number) =>
  `M${n(x)} ${n(y - size)}Q${n(x)} ${n(y)} ${n(x + size)} ${n(y)}Q${n(x)} ${n(y)} ${n(x)} ${n(y + size)}Q${n(x)} ${n(y)} ${n(x - size)} ${n(y)}Q${n(x)} ${n(y)} ${n(x)} ${n(y - size)}Z`

/** Always the same numbers, so nothing moves from one drawing to the next. */
export function randomFrom(seed: number): () => number {
  let state = seed
  return () => (state = (state * 16_807) % 2_147_483_647) / 2_147_483_647
}

/** A vertical gradient called `id`. */
export const fade = (id: string, from: string, to: string) =>
  `<linearGradient id="${id}" x2="0" y2="1"><stop stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient>`

/** The front of a floor, from `y` down. */
export function beam(width: number, y: number, height: number): string {
  const boards = [0.16, 0.39, 0.61, 0.84].map((share) => `M${n(width * (0.5 + (share - 0.5) * 1.1))} ${y}V${y + height}`).join("")
  return `<path fill="#33215a" d="M0 ${y}H${width}V${y + height}H0Z"/><path stroke="#1a1030" stroke-width="2" d="${boards}M0 ${y + height - 1}H${width}"/><path stroke="#5a3f8c" stroke-width="2" d="M0 ${y + 1}H${width}"/>`
}

const CORNER = 8
/** The page is one tall picture: its top and its bottom have round corners. */
export const roundTop = (width: number, height: number) => `M0 ${n(height)}V${CORNER}Q0 0 ${CORNER} 0H${n(width - CORNER)}Q${n(width)} 0 ${n(width)} ${CORNER}V${n(height)}Z`
export const roundBottom = (width: number, height: number) => `M0 0H${n(width)}V${n(height - CORNER)}Q${n(width)} ${n(height)} ${n(width - CORNER)} ${n(height)}H${CORNER}Q0 ${n(height)} 0 ${n(height - CORNER)}Z`
