import { n } from "./svg.ts"

/** What the pictures of the night have in common. They keep the same colours on a light page and on a dark one. */
export const NIGHT = { top: "#07050d", deck: "#1c1338", wall: "#38245e" }

/** A column is a hundredth of the page, in the units of the desktop drawings. */
export const COLUMN = 8.46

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

export const CORNER = 8
/** The top of a panel, or its bottom, with round corners. */
export const roundTop = (width: number, height: number) => `M0 ${n(height)}V${CORNER}Q0 0 ${CORNER} 0H${n(width - CORNER)}Q${n(width)} 0 ${n(width)} ${CORNER}V${n(height)}Z`
export const roundBottom = (width: number, height: number, left = true, right = true) =>
  `M0 0H${n(width)}V${right ? `${n(height - CORNER)}Q${n(width)} ${n(height)} ${n(width - CORNER)} ${n(height)}` : n(height)}H${left ? `${CORNER}Q0 ${n(height)} 0 ${n(height - CORNER)}` : 0}Z`
