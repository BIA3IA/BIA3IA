import { BOTTLES, ORG } from "../config.ts"
import type { Tile } from "./cards.ts"
import type { Guild } from "./github.ts"
import type { Metrics } from "./metrics.ts"
import { fade, NIGHT, star } from "./night.ts"
import { EDGE, FALL, RYUK, RYUK_CSS, RYUK_DEFS } from "./ryuk.ts"
import { type Format, measure, n, outline, paragraph, type Picture, text } from "./svg.ts"

const HREF = `https://github.com/${ORG}`
const WORDS = ["My student association. I keep its papers and write its software.", "The fuller the bottle, the more of it I made."]

/** Glass with its bottom centre at (0, 0). The tint is the colour of its sparkles. The label has the height of its middle, its width at most and its tilt. */
type Bottle = { color: string; tint: string; top: number; neck: number; glass: string; shine: string; label: [y: number, width: number, tilt: number] }
const SHAPES: Bottle[] = [
  { color: "#ad74f7", tint: "#e2c9ff", top: -104, neck: -78, glass: "M-9-104V-78C-34-68-42-50-42-36C-42-12-24 0 0 0S42-12 42-36C42-50 34-68 9-78V-104Z", shine: "M-32-46V-26", label: [-37, 72, -3] },
  { color: "#3f9df2", tint: "#b9deff", top: -112, neck: -78, glass: "M-9-112V-78L-38-10C-40-4-37 0-31 0H31C37 0 40-4 38-10L9-78V-112Z", shine: "M-29-20V-14", label: [-20, 62, 2] },
  { color: "#ef5f77", tint: "#ffc2cc", top: -126, neck: -104, glass: "M-9-126V-104C-22-98-25-90-25-80V-8Q-25 0-17 0H17Q25 0 25-8V-80C25-90 22-98 9-104V-126Z", shine: "M-18-30V-16", label: [-52, 50, -2] },
  { color: "#f06bc0", tint: "#ffc8ea", top: -98, neck: -74, glass: "M-9-98V-74H-28Q-37-74-37-65V-9Q-37 0-28 0H28Q37 0 37-9V-65Q37-74 28-74H9V-98Z", shine: "M-30-17V-9", label: [-38, 68, 2] },
  { color: "#ff8a3d", tint: "#ffd2b0", top: -118, neck: -92, glass: "M-8-118V-92C-14-74-36-54-36-30C-36-10-20 0 0 0S36-10 36-30C36-54 14-74 8-92V-118Z", shine: "M-22-54L-26-46", label: [-32, 64, -2] },
  { color: "#7f8cff", tint: "#cdd3ff", top: -106, neck: -84, glass: "M-9-106V-84C-32-80-28-62-20-52C-40-44-42 0-26 0H26C42 0 40-44 20-52C28-62 32-80 9-84V-106Z", shine: "M-27-20V-10", label: [-30, 58, 3] },
]

/** A paper label. Long names go on two lines at a hyphen, and then they get smaller. */
function label(name: string, [y, most, tilt]: Bottle["label"]): string {
  const wide = (content: string) => measure(content, { size: 13.5, face: "b" })
  const parts = name.split(/(?<=[-_.])/)
  const splits = parts.map((_, i) => [parts.slice(0, i).join(""), parts.slice(i).join("")].filter(Boolean))
  const longest = (lines: string[]) => Math.max(...lines.map(wide))
  const lines = wide(name) <= most - 12 ? [name] : splits.reduce((best, split) => (longest(split) < longest(best) ? split : best))
  const size = 13.5 * Math.min(1, (most - 12) / longest(lines))
  const [a, b] = [Math.max(42, Math.min(most, longest(lines) + 16)) / 2, lines.length > 1 ? 16.5 : 12.5]
  return `<g transform="translate(0 ${y}) rotate(${tilt})"><path fill="#1a1020" opacity=".35" d="M${n(-a)} ${-b + 2}Q0 ${-b + 6} ${n(a)} ${-b + 2}V${b + 1.5}Q0 ${b + 5.5} ${n(-a)} ${b + 1.5}Z"/><path fill="#f3e6c8" d="M${n(-a)} ${-b}Q0 ${-b + 4} ${n(a)} ${-b}V${b}Q0 ${b + 4} ${n(-a)} ${b}Z"/>`
    + `<path fill="none" stroke="#a5803f" stroke-width=".8" d="M${n(-a + 2.5)} ${n(-b + 2.8)}Q0 ${n(-b + 6.5)} ${n(a - 2.5)} ${n(-b + 2.8)}V${n(b - 2)}Q0 ${n(b + 1.5)} ${n(-a + 2.5)} ${n(b - 2)}Z"/>`
    + `<g color="#35204a">${lines.map((content, i) => outline(0, 5.6 + (i - (lines.length - 1) / 2) * 12.5, content, { size, face: "b" })).join("")}</g></g>`
}

/** A potion, as full as my part of the merged pull requests of its repository. */
function potion({ repo, mine, total }: Guild, i: number): string {
  const { color, tint, top, neck, glass, shine, label: place } = SHAPES[i % SHAPES.length]
  const level = neck * (0.06 + 0.94 * (total ? Math.min(1, mine / total) : 0))
  const bubbles = [0, 1, 2, 3].map((k) => `<circle class="bubble" style="--by:${n(level + 6)}px;animation-delay:-${n(k * 1.1 + i * 0.37)}s" cx="${-14 + k * 10}" cy="-3" r="${n(1.5 + (k % 3) * 0.8)}" fill="#fff" opacity=".55"/>`).join("")
  const gleams = [[-37, -66, 8.5], [30, -84, 10], [40, -48, 7], [-41, -14, 7], [-20, top + 12, 7], [22, -10, 8], [-24, -22, 6], [36, -112, 6]].map(([x, y, size], k) =>
    `<path class="gleam" style="transform-origin:${x}px ${y}px;animation-delay:-${n((k * 1.61 + i * 0.83) % 3.8)}s" fill="${k % 2 ? "#fff" : tint}" d="${star(x, y, size)}"/>`).join("")
  return `<defs><radialGradient id="halo"><stop stop-color="${color}" stop-opacity=".3"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient><clipPath id="glass"><path d="${glass}"/></clipPath></defs>`
    + `<ellipse class="halo" cy="-36" rx="46" ry="62" fill="url(#halo)"/><path d="${glass}" fill="#cfc4ee" fill-opacity=".09"/><g clip-path="url(#glass)"><path class="wave" style="animation-delay:-${n(i * 0.7)}s" fill="${color}" d="M-90 ${n(level)}q11-5 22 0${"t22 0".repeat(7)}V4H-90Z"/>`
    + `<rect x="-50" y="${n(level + 8)}" width="34" height="140" fill="#fff" opacity=".13"/><path opacity=".2" d="M10 4C30-10 34-40 26-80H60V4Z"/>${bubbles}</g>`
    + `<path d="${glass}" fill="none" stroke="#ddd3f2" stroke-width="1.700" stroke-linejoin="round"/><path fill="none" stroke="#fff" stroke-width="2.400" stroke-linecap="round" opacity=".65" d="${shine}"/>`
    + `<path fill="#a9764a" stroke="#6b4527" d="M-7 ${top + 5}L-8 ${top - 10}H8L7 ${top + 5}Z"/><path stroke="#ddd3f2" stroke-width="3.400" stroke-linecap="round" d="M-11 ${top}H11"/><path fill="none" stroke="#caa56a" stroke-width="2" d="M-9 ${neck + 2}H9"/>${gleams}${label(repo.split("/")[1], place)}`
}

/** A bunch of lavender that hangs from a shelf. */
function herb(x: number, y: number, length: number): string {
  const twigs = [-2, -1, 0, 1, 2].map((side) => `<path fill="none" stroke="#7a6699" stroke-width="1.600" stroke-linecap="round" d="M${x} ${y + 14}Q${x + side * 4} ${n(y + 14 + length / 2)} ${x + side * 7} ${y + 14 + length}"/>`
    + [0.45, 0.6, 0.75, 0.9, 1].map((at) => `<circle r="${n(2.6 - at)}" cx="${n(x + side * 7 * at)}" cy="${n(y + 14 + length * at)}" fill="#a98be0"/>`).join("")).join("")
  return `<g class="herb" style="transform-origin:${x}px ${y}px"><path stroke="#8a6b45" stroke-width="1.300" d="M${x} ${y}V${y + 14}"/>${twigs}<path stroke="#caa56a" stroke-width="3" d="M${x - 4} ${y + 15}H${x + 4}"/></g>`
}

/** What I am at PoliNetwork, signed again and again. 192 wide and 96 high. */
const SCROLL = `<path stroke="#8a6b45" stroke-width="1.200" fill="none" d="M20 6L96-14L172 6"/><circle cx="96" cy="-14" r="2.500" fill="#caa56a"/><path fill="#ead9b4" d="M10 10H182V92Q96 100 10 92Z"/><path fill="#cdb585" d="M10 82Q96 90 182 82V92Q96 100 10 92Z" opacity=".6"/><rect x="2" y="3" width="188" height="10" rx="5" fill="#d9c294"/><path fill="#b99a63" d="M2 8a5 5 0 0 1 10 0a5 5 0 0 1-10 0ZM180 8a5 5 0 0 1 10 0a5 5 0 0 1-10 0Z"/>`
  + `<g style="--ink:#35204a;--muted:#5c4668">${text(96, 41, "Secretary", { size: 25, face: "h", anchor: "middle" })}${text(96, 59, "on the board", { size: 13, color: "muted", anchor: "middle" })}</g>`
  + `<path class="sign" pathLength="1" fill="none" stroke="#5a3fb0" stroke-width="1.500" stroke-linecap="round" d="M52 76C56 62 64 64 60 74C58 82 52 78 60 74C66 70 68 72 67 77C70 70 74 71 73 77C77 69 82 71 80 77C88 70 92 72 90 78C100 72 112 76 128 73"/>`
  + `<circle cx="158" cy="82" r="10" fill="#8d2b4f"/><circle cx="158" cy="82" r="6.500" fill="none" stroke="#c65f85"/><path fill="#c65f85" d="M160 77.500a5 5 0 1 0 0 9a4.300 4.300 0 0 1 0-9Z"/>`
  + `<g class="quill"><path fill="#f3edf9" d="M0 0C6-14 18-30 38-36C34-18 20-6 0 0Z"/><path fill="none" stroke="#9c86d6" d="M-3 3L30-29M10-9L22-10M16-16L28-18"/></g>`
/** Between a signature and the next the quill floats in the air, up and down seven times. */
const HOVER = Array.from({ length: 15 }, (_, i) => `${n(13 + i * 5.75)}%{transform:${i % 2 ? `translate(${i % 4 === 1 ? 145 : 136}px,69px) rotate(${i % 4 === 1 ? 15 : 5}deg)` : `translate(140px,55px) rotate(${i % 4 ? 2 : 13}deg)`}}`).join("")
const SCROLL_CSS = `.sign{stroke-dasharray:1;animation:sign 40s linear infinite}@keyframes sign{0%,2.500%{stroke-dashoffset:1}10%,94%{stroke-dashoffset:0;opacity:1}96.500%{stroke-dashoffset:0;opacity:0}96.750%{stroke-dashoffset:1;opacity:0}to{stroke-dashoffset:1}}`
  + `.quill{transform:translate(140px,66px) rotate(10deg);animation:quill 40s ease-in-out infinite}@keyframes quill{0%,2.500%,to{transform:translate(54px,74px)}4%{transform:translate(61px,68px) rotate(-8deg)}5.500%{transform:translate(68px,75px) rotate(4deg)}7%{transform:translate(80px,71px) rotate(-6deg)}8.500%{transform:translate(92px,76px) rotate(3deg)}10%{transform:translate(130px,72px)}${HOVER}}`

type Plank = { y: number; right: number; brackets: number[]; herbs: [x: number, length: number][] }
/** The whole room. The pictures of the section are windows on it, so they always match at the edges. */
type Room = { height: number; strip: number; scroll: [number, number]; planks: Plank[]; slots: { x: number; plank: number; share: number }[]; scale: number; cat: { x: number; share: number; top: number } }

const DESKTOP_ROOM: Room = {
  height: 432, strip: 124, scroll: [624, 24], scale: 1.1,
  planks: [{ y: 276, right: 712 + EDGE, brackets: [18, 764], herbs: [[142, 46], [190, 34], [575, 42]] }],
  slots: [14, 12, 12, 12, 12, 12].map((share, i) => ({ share, plank: 0, x: 67.7 + i * 101.52 })), cat: { x: 712, share: 26, top: 124 },
}
const PHONE_ROOM: Room = {
  height: 940, strip: 252, scroll: [79, 146], scale: 1,
  planks: [
    { y: 398, right: 354, brackets: [18, 332], herbs: [[126, 26], [246, 30]] },
    { y: 592, right: 354, brackets: [18, 332], herbs: [[70, 30], [196, 24]] },
    { y: 796, right: 196 + EDGE, brackets: [18, 248], herbs: [[96, 40], [140, 30]] },
  ],
  slots: [33, 34, 33, 33, 34, 33].map((share, i) => ({ share, plank: Math.floor(i / 3), x: [57.75, 175, 292.25][i % 3] })), cat: { x: 196, share: 100, top: 640 },
}

/** The wall, the floor and the shelves, as wide as the page. */
function scenery({ height, planks }: Room, width: number, seen: (x: number, y: number) => boolean): string {
  const floor = planks.at(-1)!.y + FALL
  const boards = [0.16, 0.39, 0.61, 0.84].map((share) => `M${n(width * share)} ${floor - 14}L${n(width * (0.5 + (share - 0.5) * 1.1))} ${height}`).join("")
  return `<rect width="${width}" height="${height}" fill="url(#wall)"/><rect width="${width}" height="${floor - 14}" fill="url(#damask)"/><path fill="#1a1030" d="M0 ${floor - 14}H${width}V${height}H0Z"/><path stroke="#4a3277" stroke-width="2" d="M0 ${floor - 14}H${width}"/><path stroke="#2c1d4e" d="M0 ${floor + 10}H${width}${boards}"/>`
    + planks.map(({ y, right, brackets, herbs }) => `<path fill="#432a20" d="${brackets.map((x) => `M${x - 8} ${y + 26}H${x + 8}V${y + (height > 600 ? 44 : 70)}Q${x} ${y + 44} ${x - 8} ${y + 40}Z`).join("")}"/>${herbs.filter(([x]) => seen(x, y)).map(([x, length]) => herb(x, y + 26, length)).join("")}`
      + `<path fill="url(#wood)" d="M-4 ${y}H${right}V${y + 28}H-4Z"/><path stroke="#8d6044" d="M0 ${y + 0.5}H${right}"/><path fill="none" stroke="#2f1c15" opacity=".7" d="M0 ${y + 18}Q${n(right / 4)} ${y + 22} ${n(right / 2)} ${y + 17}T${right} ${y + 19}"/>`).join("")
}

/** A window on the room: a piece of the scenery with something in front of it. */
function view(room: Room, width: number, [x, y, w, h]: [number, number, number, number], front: string, css: string): Picture {
  const herbs = scenery(room, width, (at, plank) => at > x && at < x + w && plank >= y && plank < y + h)
  const defs = `<defs><linearGradient id="wall" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="${room.height}"><stop stop-color="${NIGHT.deck}"/><stop offset="1" stop-color="${NIGHT.wall}"/></linearGradient>${fade("wood", "#6d4630", "#432a20")}`
    + `<pattern id="damask" width="56" height="56" patternUnits="userSpaceOnUse"><path fill="#b796e2" opacity=".07" d="M28 8Q28 28 34 28Q28 28 28 48Q28 28 22 28Q28 28 28 8ZM3-5a6 6 0 1 0 0 10a7 7 0 0 1 0-10ZM59-5a6 6 0 1 0 0 10a7 7 0 0 1 0-10ZM3 51a6 6 0 1 0 0 10a7 7 0 0 1 0-10ZM59 51a6 6 0 1 0 0 10a7 7 0 0 1 0-10Z"/></pattern></defs>`
  const body = `${defs}<g transform="translate(${n(-x)} ${n(-y)})">${herbs}${front}</g>`
  return { width: w, height: h, body, css: css + (body.includes('class="herb"') ? ".herb{animation:herb 6s ease-in-out infinite}@keyframes herb{from,to{transform:rotate(-2deg)}50%{transform:rotate(3deg)}}" : "") }
}

const POTION_CSS = ".gleam{animation:gleam 3.800s ease-in-out infinite}@keyframes gleam{from,60%,to{opacity:0;transform:scale(.2)}30%{opacity:1;transform:rotate(45deg)}}.halo{animation:halo 5s ease-in-out infinite}@keyframes halo{50%{opacity:.5}}.wave{animation:wave 3.600s linear infinite}@keyframes wave{to{transform:translateX(44px)}}.bubble{animation:bubble 4.400s linear infinite}@keyframes bubble{85%{opacity:.55}to{transform:translateY(var(--by));opacity:0}}"

/** The repositories with a bottle: those with something of mine, the ones with more of my work first. */
export const potions = ({ guild }: Pick<Metrics, "guild">) => guild.filter(({ mine }) => mine > 0).sort((a, b) => b.mine - a.mine).slice(0, BOTTLES)

export const describeShelf = (metrics: Metrics) =>
  `My work at PoliNetwork, my student association: I am its secretary, on the board, and I write its software. A shelf with a potion for each of ${potions(metrics).map(({ repo }) => repo.split("/")[1]).join(", ")}, fuller when more of it is mine.`

export function shelf(metrics: Metrics): Tile[] {
  const roomOf = ({ phone }: Format) => (phone ? PHONE_ROOM : DESKTOP_ROOM)
  const bottles = potions(metrics)
  const top: Tile = {
    name: "shelf-top", href: HREF, alt: describeShelf(metrics), shares: [100, 100],
    draw(format) {
      const { phone, width } = format
      const room = roomOf(format)
      const title = text(phone ? 14 : 16, phone ? 40 : 46, "My work at PoliNetwork", { size: phone ? 30 : 36, face: "h" })
      let y = phone ? 66 : 73
      const words = WORDS.map((sentence) => {
        const block = paragraph(phone ? 14 : 17, y, phone ? width - 28 : 560, sentence, { size: 16.5, color: "muted" }, 20)
        y = block.bottom + 21
        return block.svg
      }).join("")
      return view(room, width, [0, 0, width, room.strip], `${title}${words}<g transform="translate(${room.scroll.join(" ")})">${SCROLL}</g>`, SCROLL_CSS)
    },
  }
  const slots = DESKTOP_ROOM.slots.map((_, i): Tile => ({
    name: `potion-${i + 1}`, href: bottles[i] ? `https://github.com/${bottles[i].repo}` : HREF, alt: bottles[i] ? `${bottles[i].repo.split("/")[1]}, a potion` : "PoliNetwork",
    shares: [DESKTOP_ROOM.slots[i].share, PHONE_ROOM.slots[i].share],
    draw(format) {
      const room = roomOf(format)
      const { x, plank, share } = room.slots[i]
      const before = room.slots.slice(0, i).filter((slot) => slot.plank === plank).reduce((sum, slot) => sum + slot.share, 0)
      const { y } = room.planks[plank]
      const [from, to] = format.phone ? [y - 146, y + 48] : [room.strip, room.height]
      const width = (share * format.width) / 100
      return view(room, format.width, [(before * format.width) / 100, from, width, to - from], bottles[i] ? `<g transform="translate(${x} ${y}) scale(${room.scale})">${potion(bottles[i], i)}</g>` : "", bottles[i] ? POTION_CSS : "")
    },
  }))
  const ryuk: Tile = {
    name: "ryuk", href: HREF, alt: "Ryuk, my grey tabby cat, sits next to a vial and pushes it off the shelf", shares: [DESKTOP_ROOM.cat.share, 100],
    draw(format) {
      const room = roomOf(format)
      const { x, share, top } = room.cat
      const width = (share * format.width) / 100
      return view(room, format.width, [format.width - width, top, width, room.height - top], `<defs>${RYUK_DEFS}</defs><g transform="translate(${x} ${room.planks.at(-1)!.y})">${RYUK}</g>`, RYUK_CSS)
    },
  }
  return [top, ...slots, ryuk]
}
