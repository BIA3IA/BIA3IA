import { type Family, GROUPS, LOGIN, type Project } from "../config.ts"
import { icon, motionCss, moving } from "./icons.ts"
import { awake, type Metrics, repoOf, slug } from "./metrics.ts"
import { beam, fade, NIGHT, randomFrom, star } from "./night.ts"
import { type Format, measure, n, outline, type Picture } from "./svg.ts"

/** Colours of the families, bright enough for the night. */
const COLORS: Record<Family, string> = { violet: "#ad74f7", poli: "#3f9df2", hackathon: "#f06bc0", tommi: "#ff8a3d" }

/** Width and height of a card. Everything on it is drawn in this box. */
const [W, H] = [112, 196]

const line = (d: string, opacity = 0.75, width = 0.8) => `<path fill="none" stroke="currentColor" stroke-width="${width}" opacity="${opacity}" stroke-linecap="round" d="${d}"/>`
const shape = (d: string, opacity = 0.9) => `<path fill="currentColor" opacity="${opacity}" d="${d}"/>`
const dot = (x: number, y: number, r: number) => `<circle cx="${n(x)}" cy="${n(y)}" r="${r}" fill="currentColor"/>`

/** Rays around a point, every other one longer. */
function rays(cx: number, cy: number, from: number, to: number, count: number): string {
  return Array.from({ length: count }, (_, i) => {
    const angle = (Math.PI * 2 * i) / count
    const end = i % 2 ? to : to * 0.8
    return `M${n(cx + Math.cos(angle) * from)} ${n(cy + Math.sin(angle) * from)}L${n(cx + Math.cos(angle) * end)} ${n(cy + Math.sin(angle) * end)}`
  }).join("")
}

/** Soft lines for the ground, from `top` to `bottom`. */
function ground(top: number, bottom: number, wave: number, opacity = 0.45): string {
  let d = ""
  for (let y = top; y < bottom; y += 4.5) d += `M8 ${y}Q34 ${y - wave} 56 ${y}T104 ${y}`
  return line(d, opacity)
}

const sky = (wait: number, places: number[][]) =>
  places.map(([x, y, size], i) => moving("spark", `${x}px ${y}px`, wait + i * 0.13, shape(star(x, y, size)), { seconds: 1.9 })).join("")

const turning = (wait: number, origin: string, by: number, d: string, opacity: number) => moving("wheel", origin, wait, line(d, opacity), { by: `${by}deg` })
const CENTRE = "56px 88px"

/** What is behind the drawing of a project. */
const SCENES = {
  hills: (wait) => turning(wait, "56px 48px", 90, rays(56, 48, 8, 17, 16), 0.8) + dot(56, 48, 6) + moving("sway", CENTRE, wait, line("M-6 128Q30 106 52 122T118 112", 0.9, 1) + ground(132, 154, 6, 0.4)),
  rays: (wait) => turning(wait, CENTRE, 40, rays(56, 88, 37, 70, 36), 0.55),
  moons: (wait) => [shape("M24 50a11 11 0 1 0 8 19a13 13 0 0 1-8-19Z"), dot(56, 46, 9), shape("M88 50a11 11 0 1 1-8 19a13 13 0 0 0 8-19Z")]
    .map((moon, i) => moving("rise", CENTRE, wait + i * 0.25, moon, { seconds: 1.9 })).join("") + line("M20 156V80M24 156V80M88 156V80M92 156V80M16 80H28M84 80H96", 0.8, 1),
  stars: (wait) => sky(wait, [[56, 44, 9], [26, 60, 5], [86, 60, 5], [22, 102, 4], [90, 102, 4], [36, 134, 5], [76, 134, 5]]) + ground(146, 156, 4),
  glow: (wait) => turning(wait, CENTRE, 45, rays(56, 88, 38, 48, 48), 0.7) + turning(wait, CENTRE, -60, rays(56, 88, 54, 66, 24), 0.6),
  wheel: (wait) => moving("wheel", CENTRE, wait, line(`${[36, 41, 48].map((r) => `M${56 - r} 88a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0-${r * 2} 0`).join("")}${rays(56, 88, 41, 48, 32)}`, 0.7)
    + [[1, 0], [0, 1], [-1, 0], [0, -1]].map(([x, y]) => dot(56 + x * 44.5, 88 + y * 44.5, 3.2)).join(""), { by: "360deg" }),
  hang: () => line("M18 40H94M24 40V156M88 40V156", 0.9, 1.4) + line("M24 60L18 54M88 72L94 64M24 98L18 92", 0.8, 1.2) + ground(146, 156, 4),
  night: (wait) => moving("rock", "56px 50px", wait, shape("M60 36a13 13 0 1 0 9 21a15 15 0 0 1-9-21Z")) + sky(wait, [[28, 58, 4], [86, 54, 4], [20, 92, 3], [92, 96, 3]]) + line("M8 128Q30 112 56 118T104 124", 0.9, 1) + ground(132, 154, 6, 0.4),
  flames: (wait) => turning(wait, "56px 82px", 36, rays(56, 82, 36, 52, 40), 0.5)
    + ["M4 157C6 136 16 138 16 118C28 130 26 146 38 157Z", "M30 157C32 138 44 140 42 118C58 132 60 144 62 157Z", "M58 157C64 144 62 138 72 116C80 132 92 134 92 120C104 136 106 148 106 157Z"]
      .map((d, i) => moving("burn", "56px 157px", wait + i * 0.14, shape(d, 0.62))).join(""),
  bolt: (wait) => moving("bolt", CENTRE, wait, shape("M84 34L66 58H76L64 80L92 52H81L94 34Z")) + moving("sway", CENTRE, wait, line("M8 58Q18 48 28 56Q38 48 44 58M12 66Q22 58 32 64", 0.7, 1)) + ground(134, 156, 5),
  sea: (wait) => turning(wait, "56px 50px", 90, rays(56, 50, 15, 29, 24), 0.8) + dot(56, 50, 11)
    + [118, 125, 132, 139, 146, 153].map((y, i) => moving("sea", CENTRE, wait, line(`M-40 ${y}q6-5 12 0${"t12 0".repeat(14)}`, 0.65), { by: `${i % 2 ? -24 : 24}px` })).join(""),
} satisfies Record<string, (wait: number) => string>

/** The major arcana by number, each with its scene. */
const ARCANA: [title: string, scene: keyof typeof SCENES][] = [
  ["The Fool", "hills"], ["The Magician", "rays"], ["The High Priestess", "moons"], ["The Empress", "stars"], ["The Emperor", "glow"], ["The Hierophant", "rays"],
  ["The Lovers", "moons"], ["The Chariot", "hills"], ["Strength", "flames"], ["The Hermit", "glow"], ["Wheel of Fortune", "wheel"], ["Justice", "rays"],
  ["The Hanged Man", "hang"], ["Death", "night"], ["Temperance", "rays"], ["The Devil", "flames"], ["The Tower", "bolt"], ["The Star", "stars"],
  ["The Moon", "night"], ["The Sun", "sea"], ["Judgement", "glow"], ["The World", "wheel"],
]
const ROMAN = ["0", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX", "XXI"]

const SUITS: Record<Exclude<Family, "violet">, { name: string; gap: number; sign: string }> = {
  poli: { name: "Swords", gap: 12.4, sign: "M0-9L2-6V3H5V5H1V9H-1V5H-5V3H-2V-6Z" },
  hackathon: { name: "Wands", gap: 12.4, sign: "M-1.200 9V-3H1.200V9ZM0-10L1.500-6.500L5-5L1.500-3.500L0 0L-1.500-3.500L-5-5L-1.500-6.500Z" },
  tommi: { name: "Hearts", gap: 20, sign: "M0 8C-4 4-8 1-8-3.500C-8-8-2-9 0-4.500C2-9 8-8 8-3.500C8 1 4 4 0 8Z" },
}
const COUNTS = ["Ace", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"]

export type Card = {
  project: Project
  family: Family
  /** What is written at the top. */
  number: string
  /** What the card is in a real deck. */
  title: string
  /** For a major arcana the scene, for the others how many signs of the suit. */
  scene: keyof typeof SCENES | number
}

/** "very-normal-place" as I would write it. */
const spell = (repo: string) => repo.replace(/[-_]+/g, " ").trim().replace(/(^| )\p{Ll}/gu, (letter) => letter.toUpperCase())

/** The deck, suit by suit. My new repositories take the arcana that nobody has yet, the oldest first, so the next one does not move them. */
export function deck({ fresh, closed }: Pick<Metrics, "fresh" | "closed">): Record<Family, Card[]> {
  const of = (family: Family) => GROUPS.filter((group) => group.family === family).flatMap((group) => group.projects)
    .map((project) => (closed.includes(repoOf(project.href) ?? "") ? { ...project, href: undefined } : project))
  const mine: Project[] = [
    ...of("violet"),
    ...fresh.toReversed().map((repo) => ({ name: spell(repo.split("/")[1]), icon: "eye", href: `https://github.com/${repo}` })),
  ]
  const free = ARCANA.map((_, i) => i).filter((i) => !mine.some((project) => project.card === i))
  const majors = mine.map((project) => ({ project, i: project.card ?? free.shift() })).filter((entry): entry is { project: Project; i: number } => entry.i !== undefined)
  const minor = (family: Exclude<Family, "violet">): Card[] => of(family)
    .map((project, i) => ({ project, family, number: i ? ROMAN[i + 1] : "Ace", title: `${COUNTS[i]} of ${SUITS[family].name}`, scene: i + 1 }))
  return {
    violet: majors.sort((a, b) => a.i - b.i).map(({ project, i }) => ({ project, family: "violet", number: ROMAN[i], title: ARCANA[i][0], scene: ARCANA[i][1] })),
    poli: minor("poli"), hackathon: minor("hackathon"), tommi: minor("tommi"),
  }
}

/** The name in the box at the bottom. A phone shows it larger and alone, on two lines when it is long. */
function names({ project, title }: Card, phone: boolean): string {
  const fit = (content: string, face: "b" | undefined, max: number) => Math.min(max, 90 / measure(content, { size: 1, face }))
  if (!phone) return `<g color="#f6efe2">${outline(56, 173, project.name, { size: fit(project.name, "b", 11.5), face: "b" })}</g>${outline(56, 184, title, { size: fit(title, undefined, 9.5) })}`
  const words = project.name.split(" ")
  const splits = words.map((_, i) => [words.slice(0, i).join(" "), words.slice(i).join(" ")].filter(Boolean))
  const size = (lines: string[]) => Math.min(...lines.map((content) => fit(content, "b", 18)))
  // Two lines only when they make the letters clearly larger.
  const lines = splits.reduce((best, split) => (size(split) > size(best) * 1.12 ? split : best))
  return `<g color="#f6efe2">${lines.map((content, i) => outline(56, (lines.length > 1 ? 165 : 174) + i * 17, content, { size: size(lines), face: "b" })).join("")}</g>`
}

const frame = (fill: string) => `<rect x=".75" y=".75" width="${W - 1.5}" height="${H - 1.5}" rx="7" fill="${fill}" stroke="currentColor" stroke-width="1.3"/>`

/** The back of a card: a moon, or a lock when the project is private. */
const back = (locked: boolean) => `${frame("#231742")}<rect x="7" y="7" width="98" height="182" rx="3" fill="url(#diamonds)" stroke="currentColor" stroke-width=".8"/><circle cx="56" cy="98" r="27" fill="#231742" stroke="currentColor"/>${dot(56, 98, 19)}`
  + (locked ? `<path fill="#231742" d="M56 87a6.500 6.500 0 0 0-3.500 12L50 110H62L59.500 99A6.500 6.500 0 0 0 56 87Z"/>` : `<circle cx="63" cy="93" r="16" fill="#231742"/>${shape(star(65, 93, 8), 1)}`)

/** Seconds from the turn to move of a card to that of the next. Closer than this too many move together, and the page is slow. */
const APART = 1

/** Seconds a card takes to show its back and return, and how many before it stops for good. */
const TURN = 5
const REST = 300

/** The moments a card turns over, by chance but always the same for the same `seed`. */
export function turns(seed: number): number[] {
  // Cubed, or cards next to each other would turn one after the other like a wave.
  const random = randomFrom(seed ** 3 * 7919)
  random()
  const moments: number[] = []
  for (let at = 3 + random() * 32; at < REST; at += TURN + 17 + random() * 30) moments.push(at)
  return moments
}

/** Two sides cannot be seen from their edge, so there the card changes side. */
function turnCss(moments: number[]): string {
  const animation = (name: string, seconds: number, later = "") => `animation:${moments.map((at) => `${name} ${seconds}s ${later ? `calc(${n(at)}s + ${later})` : `${n(at)}s`}`).join(",")}`
  const [there, back] = ["transform:scaleX(0) skewY(-7deg)", "transform:scaleX(0) skewY(7deg);animation-timing-function:ease-out"]
  return `.turn{transform-origin:56px 98px;${animation("turn", TURN)}}@keyframes turn{from,75%{animation-timing-function:ease-in}12%{${there}}12.010%{${back}}25%,75%{transform:none}88%{${there}}88.010%{${back}}}`
    + `.back{opacity:0;${animation("back", TURN)}}@keyframes back{from,12%{opacity:0}12.010%,88%{opacity:1}88.010%,to{opacity:0}}`
    + `.glint{opacity:0;${animation("glint", 1.5, "var(--later)")}}@keyframes glint{50%{opacity:1;transform:rotate(45deg)}from,to{opacity:0;transform:scale(.2)}}`
}

/**
 * What a card with new commits has around it: a glow, two lights on opposite sides of the edge, and stars. They stay lit,
 * and when it is the card's turn to move the glow breathes, the lights run half the edge, each to the place of the other,
 * and the stars twinkle. They must all stop between two turns: one that never does has the whole card drawn at every frame.
 */
const HALO = [[12, 0.07], [7, 0.14], [3.5, 0.3]].map(([width, opacity]) => `<rect width="${W}" height="${H}" rx="7" fill="none" stroke="currentColor" stroke-width="${width}" opacity="${opacity}"/>`).join("")
const LIGHTS = [[20, 0.3, 3.2], [12, 0.5, 2.4], [4, 1, 2]].map(([length, opacity, width]) => `<rect class="alive chase" x=".75" y=".75" width="${W - 1.5}" height="${H - 1.5}" rx="7" pathLength="100" fill="none" stroke="#fbf3ff" stroke-linecap="round" stroke-width="${width}" opacity="${opacity}" stroke-dasharray="${length} ${50 - length}" stroke-dashoffset="${length}" style="--to:${length - 50}px;animation-duration:3.500s"/>`).join("")
const stars = (wait: number) => [[0, 24, 6], [W, 52, 7], [30, 0, 5.5], [0, 118, 7], [W, 150, 6], [78, H, 6.5], [92, 0, 6], [24, H, 5.5]]
  .map(([x, y, size], i) => moving("spark", `${x}px ${y}px`, wait + ((i * 0.62) % 1.9), `<path fill="#fbf3ff" d="${star(x, y, size)}"/>`, { seconds: 1.6 })).join("")

/** `wait` is when its turn comes to move, in seconds. */
function drawCard(card: Card, wait: number, phone: boolean, bright: boolean): string {
  const { project, family, scene } = card
  const bottom = phone ? 144 : 157
  const pips = bottom - 15
  const behind = typeof scene === "string" ? SCENES[scene](wait)
    : turning(wait, CENTRE, 90, rays(56, 88, 40, 47, 40), 0.5) + Array.from({ length: scene }, (_, i) => {
      const { gap, sign } = SUITS[family as Exclude<Family, "violet">]
      const x = 56 + (i - (scene - 1) / 2) * Math.min(gap, 84 / scene)
      return moving("bounce", `${n(x)}px ${pips}px`, wait + i * 0.12, `<path fill="currentColor" transform="translate(${n(x)} ${pips})" d="${sign}"/>`, { seconds: 1.5 })
    }).join("")
  const hanged = scene === "hang"
  const drawing = `<g transform="translate(56 88)${hanged ? " rotate(180)" : ""}">${icon(project.icon, 48, wait)}</g>`
  const inside = hanged ? moving("swing", "56px 40px", wait, line("M56 40V64", 0.9, 1.4) + drawing, { seconds: 3.1 }) : `<circle cx="56" cy="88" r="29" fill="#170e30"/>${drawing}`
  const front = `${frame("url(#paper)")}<path fill="none" stroke="currentColor" stroke-width=".8" d="M8 26A48 20 0 0 1 104 26V${bottom}H8ZM8 ${bottom + 4}H104V188H8Z"/><g clip-path="url(#window)">${behind}</g>${inside}${outline(56, 22, card.number, { size: 13, face: "h" })}${names(card, phone)}`
  const sparks = [[4, 30, 9], [108, 18, 7], [110, 120, 10], [2, 150, 8], [60, 2, 7], [50, 194, 8]].map(([x, y, size], i) =>
    `<path class="glint" style="transform-origin:${x}px ${y}px;--later:${n(0.3 + i * 0.14)}s" fill="#ffe3a1" d="${star(x, y, size)}"/>`).join("")
  const shine = `<g clip-path="url(#card)">${moving("shine", "0 0", wait, `<rect x="-70" y="-20" width="54" height="240" fill="url(#foil)"/>`)}</g>`
  return `<defs>${fade("paper", "#32215f", "#170e30")}<clipPath id="window"><path d="M8 26A48 20 0 0 1 104 26V${bottom}H8Z"/></clipPath><clipPath id="card"><rect width="${W}" height="${H}" rx="7"/></clipPath>`
    + `<linearGradient id="foil"><stop stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#f3e6ff" stop-opacity=".42"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>`
    + `<pattern id="diamonds" width="14" height="14" patternUnits="userSpaceOnUse"><path fill="none" stroke="#b796e2" stroke-width=".6" d="M7 0L14 7L7 14L0 7Z"/><circle cx="7" cy="7" r="1" fill="#b796e2"/></pattern></defs>`
    + moving("lift", "0 0", wait, `<g class="turn">${bright ? moving("glow", "0 0", wait, HALO, { seconds: 3.5 }) : ""}${front}${shine}<g class="back">${back(!project.href)}</g>${bright ? LIGHTS + stars(wait) : ""}</g>${sparks}`)
}

/** A piece of the table. Its shares are the parts of the page's width it takes, in hundredths, on a desktop and on a phone. */
export type Tile = { name: string; href: string; alt: string; shares: [desktop: number, phone: number]; draw: (format: Format) => Picture }

/** Of a format: hundredths taken by a card, cards in a row at most, units in a hundredth, size of a card and height of its row. */
const TABLE = {
  desktop: { cell: 14, most: 7, unit: 8.46, scale: 0.955, height: 201 },
  phone: { cell: 24, most: 4, unit: 3.5, scale: 0.68, height: 146 },
}

type Place = { share: number; side: "left" | "middle" | "right" | "alone" }

/** Rows as even as possible. The first and the last card of a row also take the empty space at its sides. */
export function places(count: number, { cell, most }: { cell: number; most: number }): Place[] {
  const rows = Math.ceil(count / most)
  return Array.from({ length: rows }, (_, row) => Math.ceil((count - row) / rows)).flatMap((length) => {
    const margin = (100 - cell * length) / 2
    return Array.from({ length }, (_, i): Place => {
      if (length === 1) return { share: 100, side: "alone" }
      return i === 0 ? { share: cell + margin, side: "left" } : i === length - 1 ? { share: cell + margin, side: "right" } : { share: cell, side: "middle" }
    })
  })
}

const PRIVATE = `https://github.com/${LOGIN}/${LOGIN}/tree/main/grimoire#cards-that-turn-over`
const MINE = `https://github.com/${LOGIN}?tab=repositories`
const table = (width: number, height: number): Picture => ({ width, height, body: `<rect width="${n(width)}" height="${height}" fill="${NIGHT.deck}"/>` })

/** All the cards, and the strip that closes the table. */
export function tiles(metrics: Metrics): Tile[] {
  const { violet, poli, hackathon, tommi } = deck(metrics)
  const all = [...violet, ...poli, ...hackathon, ...tommi]
  const phones = [violet, poli, hackathon, tommi].flatMap((cards) => places(cards.length, TABLE.phone))
  // Wands and hearts share a row, wands at the left and hearts at the right, as long as there is room between them.
  const room = 100 - 2 - (hackathon.length + tommi.length) * TABLE.desktop.cell
  const together = hackathon.length > 0 && tommi.length > 0 && room >= TABLE.desktop.cell
  const beside = (length: number, edge: number, side: Place["side"]) => Array.from({ length }, (_, i): Place => (i === edge ? { share: TABLE.desktop.cell + 1, side } : { share: TABLE.desktop.cell, side: "middle" }))
  const desktops = [
    ...[violet, poli].flatMap((cards) => places(cards.length, TABLE.desktop)),
    ...(together ? [...beside(hackathon.length, 0, "left"), ...beside(tommi.length, tommi.length - 1, "right")] : [hackathon, tommi].flatMap((cards) => places(cards.length, TABLE.desktop))),
  ]

  const dealt = all.map((card, i): Tile => {
    const { project } = card
    return {
      name: `card-${slug(project.name)}`, href: project.href ?? PRIVATE, alt: `${project.name}, ${card.title}${project.href ? "" : ". A private project"}`,
      shares: [desktops[i].share, phones[i].share],
      draw({ phone }) {
        const { cell, unit, scale, height } = TABLE[phone ? "phone" : "desktop"]
        const { share, side } = (phone ? phones : desktops)[i]
        const width = share * unit
        const middle = side === "left" ? width - (cell * unit) / 2 : side === "alone" ? width / 2 : (cell * unit) / 2
        const bright = awake(metrics, project.href)
        const body = `<g color="${COLORS[card.family]}" transform="translate(${n(middle - (W * scale) / 2)} ${n((height - H * scale) / 2)}) scale(${scale})">${drawCard(card, 4 + i * APART, phone, bright)}</g>`
        return { width, height, body: table(width, height).body + body, css: motionCss(body) + turnCss(turns(i + 1)) }
      },
    }
  })
  const strip = (name: string, share: number, draw: Tile["draw"]): Tile => ({ name, href: MINE, alt: "My repositories", shares: [share, 100], draw })
  const gap = strip("cards-gap", together ? room : 100, ({ phone, width }) => (!phone && together ? table(room * TABLE.desktop.unit, TABLE.desktop.height) : table(width, 26)))
  const end = strip("cards-end", 100, ({ width }) => ({ width, height: 26, body: `<rect width="${width}" height="26" fill="${NIGHT.deck}"/>${beam(width, 14, 12)}` }))
  return [...dealt.slice(0, all.length - tommi.length), ...(tommi.length ? [gap] : []), ...dealt.slice(all.length - tommi.length), end]
}

const listed = (cards: Card[]) => cards.map(({ project }) => project.name).join(", ")
export function describeCards(metrics: Metrics): string {
  const { violet, poli, hackathon, tommi } = deck(metrics)
  return `My projects as tarot cards. Mine: ${listed(violet)}. University: ${listed(poli)}. Hackathons: ${listed(hackathon)}. For Tommi: ${listed(tommi)}.`
}
