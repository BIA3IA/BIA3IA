import { n } from "./svg.ts"

/** The cat, a silhouette facing right in a 112 by 80 box, with its paws at (58, 74). */
export const CAT_CSS = `.leg{transform-origin:50% 4%;transform-box:fill-box;animation:step .7s ease-in-out infinite alternate}.back{animation-delay:-.7s}.tail{transform-origin:28px 36px;animation:sway 2.600s ease-in-out infinite alternate}@keyframes step{from{transform:rotate(-15deg)}to{transform:rotate(15deg)}}@keyframes sway{from{transform:rotate(3deg)}to{transform:rotate(-9deg)}}`

const TAIL = `<path class="tail s-cat" stroke-width="4.600" stroke-linecap="round" d="M29 37C15 39 8 30 9 19C9.500 12 13 8 17 9"/>`
const BODY = `<path d="M25 38C27 31 36 30 46 31.500C57 33 67 32 74 27C78 24 80 21 81.500 17L82.500 6.500L88.500 12.500L93 12.500L97.500 6.500L99 16C103 19.500 105 22.500 104 25C102 28.500 97 29.500 93 30C91 38 88 45 81 48C68 51 57 46 46 48C35 51 24 48 25 38Z"/>`
const HIND = "M27 38H43C44 48 38 53 36.500 58L36 71C38 71 40 72 40 74H31.500L30.500 58C27 52 25 45 27 38Z"
const FORE = "M71 38H84C84 50 81 56 80.500 62L80 71C82 71 84 72 84 74H75.500L74.500 60C72 53 71 46 71 38Z"

/** Paws on (x, y). */
export function walkingCat(x: number, y: number, scale: number): string {
  return `<g class="cat" transform="translate(${n(x)} ${n(y)}) scale(${scale}) translate(-58 -73.500)">${TAIL}`
    + `<path class="leg back" d="${HIND}"/><path class="leg" d="${FORE}"/><path class="leg" d="${HIND}"/><path class="leg back" d="${FORE}"/>`
    + `${BODY}<ellipse class="eye" cx="96" cy="20" rx="1.900" ry="1.500"/></g>`
}
