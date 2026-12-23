import { star } from "./night.ts"
import { n } from "./svg.ts"

/**
 * Ryuk, my cat: grey with black stripes, huge pupils and a blue collar. He sits at (0, 0) and faces right. Next to him
 * is a vial, and he does what cats do. Everything is one loop of T seconds that ends exactly as it begins.
 */
const T = 24
/** Where the vial stands, where the shelf ends and how far the floor is. */
const VIAL = 75
export const EDGE = 90
export const FALL = 118

type Step = [when: number | number[], css: string]
const frames = (name: string, steps: Step[]) =>
  `@keyframes ${name}{${steps.map(([when, css]) => `${[when].flat().map((second) => `${n((second / T) * 100)}%`).join(",")}{${css}}`).join("")}}`
const loop = (name: string, steps: Step[], origin = "0 0", easing = "ease-in-out") =>
  `.${name}{transform-origin:${origin};animation:${name} ${T}s ${easing} infinite}${frames(name, steps)}`
const move = (x: number, y: number, more = "") => `transform:translate(${x}px,${y}px)${more}`
const turn = (degrees: number, more = "") => `transform:rotate(${degrees}deg)${more}`

/** Leaning by slanting: the higher a point is the further it goes, and the paws stay on the shelf. */
const reach = (degrees: number) => `transform:skewX(${-degrees}deg)`

const FUR = "url(#fur)"
const DARK = "#28232b"
const PALE = "#e4dbd4"
const stripes = (d: string, width = 4) => `<path fill="none" stroke="${DARK}" stroke-width="${width}" stroke-linecap="round" d="${d}"/>`

const BODY = "M-6-94C-28-82-47-54-50-26C-51-8-44 0-32 0H20C32 0 36-10 36-26C37-50 40-72 30-94Z"
const HAUNCH = "M-50-24C-50-42-37-52-22-51C-5-50 5-38 5-22C5-8-4 0-18 0H-32C-44 0-50-8-50-24Z"
const HEAD = "M12-128C28-129 40-119 41-104C42-90 30-81 12-81C-6-81-18-90-17-104C-16-119-4-129 12-128Z"

export const RYUK_DEFS = `<linearGradient id="fur" gradientUnits="userSpaceOnUse" x1="0" y1="-130" x2="0" y2="0"><stop stop-color="#8d8682"/><stop offset="1" stop-color="#a59c96"/></linearGradient>`
  + `<clipPath id="body"><path d="${BODY}"/></clipPath><clipPath id="haunch"><path d="${HAUNCH}"/></clipPath><clipPath id="head"><path d="${HEAD}"/></clipPath>`
  + `<linearGradient id="brew" x2="0" y2="1"><stop stop-color="#f3a6ff"/><stop offset="1" stop-color="#c95cf0"/></linearGradient>`

const TAIL = "M-34-9C-58 0-78-10-77-30C-76-46-62-52-58-41"
const tail = `<g class="tail"><path fill="none" stroke="#928a86" stroke-width="12" stroke-linecap="round" d="${TAIL}"/><path fill="none" stroke="${DARK}" stroke-width="12" stroke-dasharray="5 8" stroke-dashoffset="-16" d="${TAIL}"/><path fill="none" stroke="${DARK}" stroke-width="12" stroke-linecap="round" d="M-60-44Q-59-44-58-41"/></g>`

const paw = (x: number, y: number) => `<path fill="${PALE}" d="M${x - 8} ${y}C${x - 9} ${y - 8} ${x - 4} ${y - 10} ${x + 2} ${y - 10}C${x + 10} ${y - 10} ${x + 13} ${y - 5} ${x + 12} ${y}Z"/><path fill="none" stroke="#8b807c" stroke-width="1.200" stroke-linecap="round" d="M${x + 3} ${y - 1}V${y - 4}M${x + 7.500} ${y - 1}V${y - 4}"/>`
const farLeg = `<path fill="#7b7472" d="M20-60C34-62 38-46 36-30L35-4H22L22-30Z"/>${stripes("M25-36L36-38M25-25L36-27M25-15L35-16", 3)}${paw(28, 0)}`

/** The shoulder is at (10, -58), the elbow at (11, -31). */
const nearLeg = `<g class="arm"><g class="fore"><path fill="${FUR}" d="M3-32C3-39 19-39 19-32L17.500-4H5Z"/><path fill="none" stroke="#7d7573" stroke-width="1.200" stroke-linecap="round" d="M3.200-31L5-9M18.800-31L17.500-9"/>${stripes("M5-23L13-22M5.500-14L13-13", 3)}${paw(11, 0)}</g><path fill="${FUR}" d="M-4-60C-4-74 24-74 24-58C24-46 20-38 19-31C18-23 4-23 3-31C2-40-4-48-4-60Z"/><path fill="none" stroke="#7d7573" stroke-width="1.200" stroke-linecap="round" d="M-1-49C1-43 2.500-38 3-31M22-46C20-40 19.500-36 19-31"/>${stripes("M1-47L11-45M3-37L12-35", 3)}</g>`

const ear = `<path fill="${FUR}" stroke="#7a7371" stroke-width=".8" d="M-14-104C-18-122-19-136-16-146Q-14-149-11-146C-3-139 3-131 6-122Z"/><path fill="#c79f98" d="M-10-117C-13-126-13-134-12-139C-6-134-3-129-1-123Z"/><path fill="none" stroke="${PALE}" stroke-width="1.200" stroke-linecap="round" d="M-9-117Q-9-125-7-129M-6-118Q-6-124-3-127"/>`
const eye = (x: number) => `<circle cx="${x}" cy="-105" r="7.800" fill="${DARK}"/><circle cx="${x}" cy="-105" r="6.900" fill="#d3d56a"/><circle cx="${x}" cy="-105" r="5.300" fill="#0d0a10"/><circle cx="${x + 2.2}" cy="-107.500" r="1.900" fill="#fff"/><circle cx="${x - 2}" cy="-102.500" r=".8" fill="#fff" opacity=".8"/>`
const head = `<g class="head">${ear}<g transform="translate(24) scale(-1 1)">${ear}</g><path fill="${FUR}" d="${HEAD}"/>`
  + `<g clip-path="url(#head)">${stripes("M-19-106L-10-104M-19-99L-10-98M-16-91L-8-92M43-106L34-104M43-99L34-98M40-91L32-92", 2.8)}<g class="face">${stripes("M4-131L6-118M12-131V-119M20-131L18-118M-4-128L-1-119M28-128L25-119", 2.8)}`
  + `<path fill="${PALE}" d="M12-99C17-98 26-96 26-89C26-81 18-78 12-78C6-78-2-81-2-89C-2-96 7-98 12-99Z"/><g class="lids">${eye(1)}${eye(23)}</g>`
  + `<path fill="#c9807c" d="M8.800-97H15.200Q15-94 12-92.500Q9-94 8.800-97Z"/><path fill="none" stroke="#4a3d42" stroke-width="1.200" stroke-linecap="round" d="M12-92.500V-90M12-90Q9-86.500 5.500-88.500M12-90Q15-86.500 18.500-88.500"/></g></g>`
  + `<path class="face" fill="none" stroke="#fff" stroke-width=".7" stroke-linecap="round" opacity=".8" d="M0-92L-22-96M0-90L-23-88M1-88L-20-81M24-92L46-96M24-90L47-88M23-88L44-81"/></g>`

const collar = `<path fill="none" stroke="#3f63ea" stroke-width="5.500" stroke-linecap="round" d="M-3-83Q13-73 28-83"/><path fill="#5b80ff" d="M1-79Q13-72 25-79L15-63Q13-61 11-63Z"/><path fill="#dfe6ff" d="${star(9, -73, 2.4)}${star(17, -73, 2.4)}${star(13, -67, 2)}"/><circle cx="24" cy="-73" r="4.200" fill="#ffd27a" stroke="#a5803f" stroke-width=".8"/>`

const cat = `${tail}<g class="lean">${farLeg}<path fill="${FUR}" d="${BODY}"/><g clip-path="url(#body)"><path fill="${PALE}" opacity=".85" d="M30-86C44-70 40-40 32-28C24-42 20-66 22-84Z"/>${stripes("M-34-78Q-14-76-7-64M-44-62Q-24-62-15-53M10-84Q15-74 12-66", 4.5)}</g></g>`
  + `<path fill="${FUR}" stroke="#7d7573" stroke-width="1.200" d="${HAUNCH}"/><g clip-path="url(#haunch)">${stripes("M-40-54Q-18-47-10-26M-52-42Q-31-38-24-16M-55-27Q-41-25-37-6", 4.5)}</g>${paw(-4, 0)}`
  + `<g class="lean">${nearLeg}${collar}${head}</g>`

const vial = `<path fill="url(#brew)" d="M-10-26H10V-5Q10-1 6-1H-6Q-10-1-10-5Z"/><path fill="none" stroke="#e4dbf5" stroke-width="1.700" d="M-5-46V-38Q-11-36-11-30V-4Q-11 0-7 0H7Q11 0 11-4V-30Q11-36 5-38V-46Z"/><path fill="#a9764a" d="M-5.500-53H5.500V-44H-5.500Z"/><path stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".6" d="M-6.500-26V-12"/>`
/** Where it lands. */
const LAND = VIAL + 20
const splash = `<g transform="translate(${LAND} ${FALL})"><g class="puddle"><path fill="#d678f2" d="M-34 5C-32-2-18 0-8-3C6-6 14 0 30 3C38 8 18 12-4 12C-22 12-36 11-34 5Z"/><path fill="none" stroke="#e4dbf5" stroke-width="1.600" d="M-24 3L-18-7L-13 4ZM-2 3L5-9L9 2ZM16 6L21-1L24 7Z"/></g>`
  + [[-30, -26], [-20, -46], [-7, -58], [7, -50], [16, -34], [22, -20]].map(([x, y], i) => `<circle class="drop" style="--x:${x}px;--y:${y}px" r="${2 + (i % 3)}" fill="#e58bff"/>`).join("") + `</g>`
const smoke = `<g transform="translate(${LAND} ${FALL})"><g class="smoke"><g fill="#d9a5ff"><circle cx="-7" cy="-5" r="9" opacity=".5"/><circle cx="7" cy="-7" r="8" opacity=".55"/><circle cx="0" cy="-16" r="10" opacity=".6"/><circle cx="-3" cy="-28" r="6" opacity=".5"/><circle cx="4" cy="-36" r="3.500" opacity=".4"/></g></g></g>`
const sparkles = `<g transform="translate(${VIAL} 0)"><g class="sparkles"><path fill="#ffe3a1" d="${[[-19, -44, 6], [18, -50, 5], [-17, -12, 5], [19, -16, 6], [0, -68, 7]].map(([x, y, size]) => star(x, y, size)).join("")}"/></g></g>`

export const RYUK = `${cat}<g transform="translate(${VIAL} 0)"><g class="slide"><g class="drops"><g class="tip">${vial}</g></g></g></g>${splash}${smoke}${sparkles}`

const PATS = [5.7, 6.5]
const PUSH = 10
const OFF = 10.9
const CRASH = 11.5
export const RYUK_CSS = [
  `.puddle,.drop,.smoke{opacity:0}`,
  `.tail{transform-origin:-34px -9px;animation:tail 4s ease-in-out infinite}@keyframes tail{50%{transform:rotate(7deg)}}`,
  loop("arm", [[[0, 4.8], turn(0)], [5.3, turn(-50)], ...PATS.flatMap((at): Step[] => [[at, turn(-60)], [at + 0.35, turn(-50)]]), [[8, 9.6], turn(-46)], [PUSH, turn(-58)], [OFF, turn(-66)], [11.3, turn(-60)], [12, turn(0)], [T, turn(0)]], "10px -58px"),
  loop("fore", [[[0, 4.8], turn(0)], [5.3, turn(-48)], ...PATS.flatMap((at): Step[] => [[at, turn(0)], [at + 0.35, turn(-42)]]), [[8, 9.6], turn(-52)], [PUSH, turn(0)], [OFF, turn(4)], [11.3, turn(-20)], [12, turn(0)], [T, turn(0)]], "11px -31px"),
  loop("lean", [[[0, 4.8], reach(0)], [[5.4, 7], reach(4)], [[8, 9.6], reach(1)], [PUSH, reach(4)], [OFF, reach(8)], [[11.6, 13], reach(6)], [[13.8, T], reach(0)]]),
  loop("head", [[[0, 3], turn(0)], [[3.6, 7], turn(5)], [[7.5, 9.2], turn(-4)], [[9.6, OFF], turn(4)], [[11.5, 13], turn(15)], [[13.6, 14.6], turn(-3)], [[15, 16], turn(-9)], [[16.6, 17], turn(9)], [[18.6, 20], turn(1)], [[20.8, T], turn(0)]], "12px -82px"),
  loop("face", [[[0, 3], move(0, 0)], [[3.4, 7], move(7, 2)], [[7.3, 9.2], move(0, 0)], [[9.5, OFF], move(7, 2)], [[11.4, 13], move(8, 5)], [[13.4, 16], move(0, 0)], [16.5, move(8, 4)], [[18.6, 20], move(7, -2)], [[20.5, T], move(0, 0)]]),
  loop("lids", [[[0, 1.5, 1.74, 8.2, 8.44, 14.1, 14.34, 14.5, 14.74, 21.2, 21.44, T], "transform:none"], [[1.62, 8.32, 14.22, 14.62, 21.32], "transform:scaleY(.08)"]], "0 -105px"),
  loop("slide", [[[0, PATS[0]], move(0, 0)], [[PATS[0] + 0.15, PATS[1]], move(1, 0)], [[PATS[1] + 0.15, PUSH], move(2, 0)], [OFF, move(14, 0)], [[CRASH, 18], move(LAND - VIAL, 0)], [[18.1, T], move(0, 0)]], "0 0", "linear"),
  loop("drops", [[[0, OFF], "transform:none;opacity:1;animation-timing-function:cubic-bezier(.5,0,.9,.6)"], [CRASH, move(0, FALL, ";opacity:1")], [CRASH + 0.02, move(0, FALL, ";opacity:0")], [18, move(0, FALL, ";opacity:0")], [18.1, move(0, -8, ";opacity:0")], [19, move(0, -8, ";opacity:1")], [[19.6, T], "transform:none;opacity:1"]]),
  loop("tip", [...PATS.flatMap((at, i): Step[] => [[i ? at : [0, at], turn(0)], [at + 0.12, turn(8 + i * 3)], [at + 0.3, turn(-4)], [at + 0.45, turn(2)], [at + 0.6, turn(0)]]), [PUSH + 0.5, turn(0)], [OFF, turn(28)], [CRASH, turn(150)], [18, turn(0)], [18.1, "transform:scale(.4)"], [19, "transform:scale(1.080)"], [[19.4, T], turn(0)]], "0 -26px", "linear"),
  loop("puddle", [[[0, CRASH - 0.02], "opacity:0;transform:scale(.2)"], [[CRASH + 0.2, 16], "opacity:1;transform:none"], [17.4, "opacity:1;transform:scale(.1,.3)"], [[17.5, T], "opacity:0;transform:scale(.1)"]]),
  loop("drop", [[[0, CRASH - 0.02], "opacity:0;transform:none"], [CRASH, "opacity:1;transform:none;animation-timing-function:ease-out"], [CRASH + 0.35, "opacity:1;transform:translate(var(--x),var(--y));animation-timing-function:ease-in"], [CRASH + 0.75, "opacity:0;transform:translate(calc(var(--x)*1.3),4px)"], [T, "opacity:0"]]),
  loop("smoke", [[[0, 16], "opacity:0;transform:scale(.2)"], [16.8, move(-3, -14, ";opacity:1")], [17.5, move(6, -60, ";opacity:1")], [18.2, move(VIAL - LAND + 6, -FALL + 4, ";opacity:1")], [18.7, move(VIAL - LAND, -FALL - 2, " scale(1.250);opacity:.9")], [19.4, move(VIAL - LAND, -FALL - 14, " scale(1.700);opacity:0")], [T, "opacity:0"]]),
  loop("sparkles", [[[0, 18.6], "opacity:0;transform:scale(.3)"], [19.2, "opacity:1;transform:none"], [20.2, "opacity:0;transform:scale(1.300) rotate(20deg)"], [T, "opacity:0"]], "0 -26px"),
].join("")
