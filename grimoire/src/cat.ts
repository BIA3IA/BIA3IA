import { n } from "./svg.ts"

/** One round of the cat's life, in seconds. It walks at the same pace everywhere, and `at` is in degrees from the top of the circle. */
const LIFE = [
  { time: 0, at: -24 }, { time: 8, at: -5 }, { time: 22, at: -5 }, { time: 36, at: 29 },
  { time: 55, at: -16 }, { time: 75, at: -16 }, { time: 80.4, at: -29 }, { time: 82.5, at: -24 },
]
const ROUND = LIFE.at(-1)!.time
const NAP = [55, 75]
const SEAT = [8, 22]
const BATH = [11.5, 19]
const BACKWARDS = [36, 80.4]

const at = (time: number) => `${n((time / ROUND) * 100)}%`
/** On between the two times and off outside, with a short fade. */
const during = (name: string, [from, to]: number[]) =>
  `@keyframes ${name}{0%,${at(from)}{opacity:0}${at(from + 0.3)},${at(to)}{opacity:1}${at(to + 0.3)},100%{opacity:0}}`

/** Without animations the cat just stands there, so only the walking one is visible by default. */
export const CAT_CSS = `.walk{transform:rotate(${LIFE[0].at}deg);animation:walk ${ROUND}s linear infinite}@keyframes walk{${LIFE.map((step) => `${at(step.time)}{transform:rotate(${step.at}deg)}`).join("")}}`
  + `.turn{animation:turn ${ROUND}s step-end infinite}@keyframes turn{0%,${at(BACKWARDS[1])}{transform:scaleX(1)}${at(BACKWARDS[0])}{transform:scaleX(-1)}}`
  + `.up{animation:up ${ROUND}s linear infinite}@keyframes up{0%,${at(SEAT[0])}{opacity:1}${at(SEAT[0] + 0.3)},${at(SEAT[1])}{opacity:0}${at(SEAT[1] + 0.3)},${at(NAP[0])}{opacity:1}${at(NAP[0] + 0.3)},${at(NAP[1])}{opacity:0}${at(NAP[1] + 0.3)},100%{opacity:1}}`
  + `.sat{opacity:0;animation:sat ${ROUND}s linear infinite}${during("sat", SEAT)}.nap{opacity:0;animation:nap ${ROUND}s linear infinite}${during("nap", NAP)}`
  + `.bath{opacity:0;animation:bath ${ROUND}s linear infinite}${during("bath", BATH)}`
  + `.bow{transform-origin:78px 26px;animation:bow ${ROUND}s ease-in-out infinite}@keyframes bow{0%,${at(BATH[0])}{transform:rotate(0)}${at(BATH[0] + 0.5)},${at(BATH[1])}{transform:rotate(13deg)}${at(BATH[1] + 0.5)},100%{transform:rotate(0)}}`
  + `.lick{transform-origin:78px 48px;animation:lick .55s ease-in-out infinite alternate}@keyframes lick{from{transform:rotate(7deg)}to{transform:rotate(-7deg)}}`
  + `.breath{transform-origin:56px 74px;animation:breath 2.400s ease-in-out infinite alternate}@keyframes breath{from{transform:scaleY(1)}to{transform:scaleY(1.060)}}`
  + `.leg{transform-origin:50% 4%;transform-box:fill-box;animation:step .7s ease-in-out infinite alternate}.back{animation-delay:-.7s}@keyframes step{from{transform:rotate(-15deg)}to{transform:rotate(15deg)}}`
  + `.tail{transform-origin:28px 36px;animation:sway 2.600s ease-in-out infinite alternate}.low{transform-origin:42px 70px}@keyframes sway{from{transform:rotate(3deg)}to{transform:rotate(-9deg)}}`

/** On Halloween it is a black cat, and only a light behind it and its eyes tell it from the night. */
export const BLACK_CAT_CSS = `.cat{--cat:#0a080d;--eye:#ffd21f;filter:url(#ember)}.cat .eye{transform-origin:50% 50%;transform-box:fill-box;transform:scale(1.500)}`

/** An SVG filter, because Safari ignores the CSS ones inside a picture. */
export const EMBER = `<defs><filter id="ember" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="0" stdDeviation="2.500" flood-color="#ff8a1f"/></filter></defs>`

// The cat is a silhouette facing right in a 112 by 80 box, with its paws at (58, 74).
const EYE = `<ellipse class="eye" cx="96" cy="20" rx="1.900" ry="1.500"/>`
const HEAD = `<path d="M78 24L82.500 6.500L88.500 12.500L93 12.500L97.500 6.500L99 16C103 19.500 105 22.500 104 25C102 28.500 97 29.500 93 30C88 33 80 31 78 24Z"/>`

const TAIL = `<path class="tail s-cat" stroke-width="4.600" stroke-linecap="round" d="M29 37C15 39 8 30 9 19C9.500 12 13 8 17 9"/>`
const BODY = `<path d="M25 38C27 31 36 30 46 31.500C57 33 67 32 74 27C78 24 80 21 81.500 17L82.500 6.500L88.500 12.500L93 12.500L97.500 6.500L99 16C103 19.500 105 22.500 104 25C102 28.500 97 29.500 93 30C91 38 88 45 81 48C68 51 57 46 46 48C35 51 24 48 25 38Z"/>`
const HIND = "M27 38H43C44 48 38 53 36.500 58L36 71C38 71 40 72 40 74H31.500L30.500 58C27 52 25 45 27 38Z"
const FORE = "M71 38H84C84 50 81 56 80.500 62L80 71C82 71 84 72 84 74H75.500L74.500 60C72 53 71 46 71 38Z"
const WALKING = `${TAIL}<path class="leg back" d="${HIND}"/><path class="leg" d="${FORE}"/><path class="leg" d="${HIND}"/><path class="leg back" d="${FORE}"/>${BODY}${EYE}`

const SITTING = `<path class="tail low s-cat" stroke-width="4.600" stroke-linecap="round" d="M44 71C32 75 20 74 16 66C13 59 18 54 22 57"/>`
  + `<path d="M71 15C66 25 54 31 46 42C39 53 36 65 41 72C42 73.500 44 74 47 74H63C63 71.500 61 70.500 58 70.500C64 68 68 64 70 58L72.500 74H82C82 71.500 80 70.500 78 70.500L78.500 56C82 48 85 40 85 24Z"/>`
  + `<g class="bath"><path class="lick s-cat" stroke-width="6.500" stroke-linecap="round" stroke-linejoin="round" d="M77 42C84 49 92 44 91 28"/></g>`
  + `<g class="bow"><g transform="translate(-10 -8)">${HEAD}${EYE}</g></g>`

const SLEEPING = `<g class="breath"><path d="M24 74C13 67 16 51 32 46C48 41 64 47 74 59C80 66 84 74 80 74Z"/></g>`
  + `<g transform="translate(-7 43) rotate(4 90 20)">${HEAD}</g><path class="s-cat" stroke-width="5" stroke-linecap="round" d="M28 71.500C18 72.500 9 71 7 65C6 61 8 58 11 59"/>`

/** The things it does, one at a time and always in the same place, for the guide. */
export const POSES = { walks: WALKING, sits: SITTING, washes: SITTING, naps: SLEEPING }

/** Paws on (x, y). */
export function livingCat(x: number, y: number, scale: number): string {
  return `<g class="walk"><g class="turn"><g class="cat" transform="translate(${n(x)} ${n(y)}) scale(${scale}) translate(-58 -73.500)">`
    + `<g class="up">${WALKING}</g><g class="sat">${SITTING}</g><g class="nap">${SLEEPING}</g></g></g></g>`
}
