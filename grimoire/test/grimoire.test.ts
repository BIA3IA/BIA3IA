import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { afterEach, mock, test } from "node:test"

process.env.GITHUB_TOKEN = "test"
delete process.env.GRIMOIRE_TOKEN
const { DRAGONS, GROUPS } = await import("../config.ts")
const { count, lastYear, local, moodOf, repoOf, starStep } = await import("../src/metrics.ts")
const { contributions, lastTouched, readSquares } = await import("../src/github.ts")
const { hasIcon, icon, motionCss } = await import("../src/icons.ts")
const { isFull, moonOf } = await import("../src/moon.ts")
const { CIRCLE, ELSEWHERE, spots, tiles } = await import("../src/circle.ts")
const { SHORTEST } = await import("../src/tiles.ts")
const { guide } = await import("../src/guide.ts")
const { files, writeReadme } = await import("../src/readme.ts")

const PROJECTS = GROUPS.flatMap((group) => group.projects)

afterEach(() => mock.restoreAll())

const EMPTY = { today: "2026-12-23", days: {}, sealed: {}, touched: {}, guild: [] }

test("dates are read in Milan, in winter and in summer", () => {
  assert.equal(local("2026-01-31T23:30:00Z"), "2026-02-01")
  assert.equal(local("2026-07-01T22:30:00Z"), "2026-07-02")
})

test("the year has 365 days and ends today", () => {
  const year = lastYear({ today: "2026-12-23", days: { "2026-12-23": 2, "2025-12-24": 1, "2025-12-23": 99 } })
  assert.equal(year.length, 365)
  assert.deepEqual(year.at(-1), { day: "2026-12-23", count: 2 })
  assert.deepEqual(year[0], { day: "2025-12-24", count: 1 })
})

/** The profile page's squares, `first` on the oldest day and nothing on the others. */
function squares(amount: number, first: string) {
  const cells = Array.from({ length: amount }, (_, i) => {
    const day = new Date(Date.UTC(2025, 11, 21 + i)).toISOString().slice(0, 10)
    return `<td data-date="${day}" id="day-${i}" data-level="1"></td><tool-tip id="tip-${i}" for="day-${i}" class="x">${i === 0 ? first : "No contributions"} on that day.</tool-tip>`
  })
  return cells.join("\n")
}

test("the profile page is read whole or not at all", () => {
  assert.deepEqual(readSquares(squares(368, "1,204 contributions")), { "2025-12-21": 1204 })
  assert.deepEqual(readSquares(squares(368, "1 contribution")), { "2025-12-21": 1 })
  assert.deepEqual(readSquares(squares(200, "1 contribution")), {})
  assert.deepEqual(readSquares(squares(368, "Some contributions")), {})
  assert.deepEqual(readSquares("<html>Sign in</html>"), {})
})

test("the star is always drawn in one stroke", () => {
  for (let points = 5; points <= 13; points++) {
    const step = starStep(points)
    const touched = new Set(Array.from({ length: points }, (_, i) => (i * step) % points))
    assert.equal(touched.size, points, `${points} points`)
  }
})

test("the moon matches the almanac", () => {
  // Total lunar eclipse of 14 March 2025, total solar eclipses of 8 April 2024 and 12 August 2026.
  assert.ok(moonOf("2025-03-13").lit > 0.99)
  assert.ok(moonOf("2024-04-08").lit < 0.01)
  assert.ok(moonOf("2026-08-12").lit < 0.01)
  // First quarter on 6 March 2025, last quarter on 22 March 2025.
  const [first, last] = [moonOf("2025-03-06"), moonOf("2025-03-22")]
  assert.ok(first.waxing && Math.abs(first.lit - 0.5) < 0.08, String(first.lit))
  assert.ok(!last.waxing && Math.abs(last.lit - 0.5) < 0.08, String(last.lit))
})

/** Answers like GitHub does for a token that only sees public repositories. */
function fakeGitHub({ sealedVisible, contentsVisible = true, profile = "", touched = {} }: { sealedVisible: boolean; contentsVisible?: boolean; profile?: string; touched?: Record<string, string[]> }) {
  const page = (nodes: unknown[]) => ({ pageInfo: { hasNextPage: false, endCursor: "" }, nodes })
  mock.method(globalThis, "fetch", async (url: string, init: { body: string }) => {
    if (!url.startsWith("https://api.github.com/")) return new Response(profile)
    const { query, variables } = JSON.parse(init.body)
    let data: unknown
    if (query.includes("contributionCalendar")) data = { user: { contributionsCollection: { contributionCalendar: { weeks: [{ contributionDays: [{ date: "2026-12-01", contributionCount: 7 }, { date: "2026-12-02", contributionCount: 0 }] }] } } } }
    else if (query.includes("repositories(")) data = { organization: { repositories: page([{ nameWithOwner: "PoliNetworkOrg/web", isFork: false }, { nameWithOwner: "PoliNetworkOrg/copied", isFork: true }]) } }
    else if (query.includes("issueCount")) data = { mine: { issueCount: 3 }, all: { pullRequests: { totalCount: 4 } } }
    else if (query.includes("r0: repository(")) data = Object.fromEntries([...query.matchAll(/(r\d+): repository\(owner: "(.+?)", name: "(.+?)"\)/g)].map(([, alias, owner, name]) =>
      [alias, touched[`${owner}/${name}`] === undefined ? null : { defaultBranchRef: { target: { history: { nodes: touched[`${owner}/${name}`].map((committedDate) => ({ committedDate })) } } } }]))
    else if (query.includes("{ id }") && !query.includes("repository(")) data = { user: { id: "me" } }
    else {
      const name = `${variables.owner}/${variables.name}`
      const sealed = DRAGONS.some((entry) => entry.repo === name)
      if (sealed && !sealedVisible) return Response.json({ data: { repository: null }, errors: [{ type: "NOT_FOUND", message: "no" }] })
      if (sealed && !contentsVisible) return Response.json({ data: { repository: { defaultBranchRef: null } }, errors: [{ type: "FORBIDDEN", message: "no" }] })
      const node = { parents: { totalCount: 1 } }
      data = { repository: { defaultBranchRef: { target: { history: page([node]) } } } }
    }
    return Response.json({ data })
  })
}

test("without the private token the last known private counts stay", async () => {
  fakeGitHub({ sealedVisible: false })
  const sealed = { [DRAGONS[0].repo]: 38 }
  assert.deepEqual((await count({ ...EMPTY, sealed })).sealed, sealed)
})

test("a token without access to contents does not turn the private counts into zeros", async () => {
  fakeGitHub({ sealedVisible: true, contentsVisible: false })
  const sealed = { [DRAGONS[0].repo]: 38 }
  assert.deepEqual((await count({ ...EMPTY, sealed })).sealed, sealed)
})

test("contributions come from the profile page, and from the API when the page cannot be read", async () => {
  mock.method(console, "warn", () => {})
  fakeGitHub({ sealedVisible: true, profile: squares(368, "5 contributions") })
  assert.deepEqual((await count()).days, { "2025-12-21": 5 })
  mock.restoreAll()
  mock.method(console, "warn", () => {})
  fakeGitHub({ sealedVisible: true })
  assert.deepEqual((await count()).days, { "2026-12-01": 7 })
})

test("when the profile page does not answer the last contributions stay", async (t) => {
  t.mock.method(globalThis, "setTimeout", (done: () => void) => queueMicrotask(done))
  t.mock.method(console, "warn", () => {})
  t.mock.method(globalThis, "fetch", async () => new Response("", { status: 429 }))
  assert.deepEqual(await contributions({ "2026-12-01": 9 }), { "2026-12-01": 9 })
})

test("every project has its own drawing and is in the circle", () => {
  for (const { icon, name } of PROJECTS) assert.ok(hasIcon(icon), name)
  assert.equal(new Set(PROJECTS.map((project) => project.icon)).size, PROJECTS.length)
  for (const { name } of PROJECTS) assert.ok(writeReadme(EMPTY).includes(name.replace(/\.$/, "")), name)
})

test("the pieces of the circle fill every row, and no row is too low for GitHub", () => {
  const rows = Map.groupBy(tiles(), (tile) => tile.y)
  let next = Math.min(...rows.keys())
  for (const [y, row] of rows) {
    assert.equal(y, next)
    let x = 0
    for (const tile of row) {
      assert.equal(tile.x, x)
      assert.equal(tile.height, row[0].height)
      x += tile.width
    }
    assert.equal(x, 100)
    assert.ok(row[0].height >= SHORTEST)
    next = y + row[0].height
  }
  assert.equal(next, 100 - Math.min(...rows.keys()))
})

test("a click on a rune opens its project, on a desktop and on a phone", () => {
  for (const { project, x, y, radius, label } of [false, true].flatMap((phone) => spots(phone).flat())) {
    // The middle of the rune, eight points around it and the middle of the name.
    const points = [...(label ? [[0, (label.top + label.bottom) / 2 - y]] : []), [0, 0], ...Array.from({ length: 8 }, (_, i) => [Math.cos((i * Math.PI) / 4) * radius * 0.6, Math.sin((i * Math.PI) / 4) * radius * 0.6])]
    for (const [dx, dy] of points) {
      const [column, row] = [x + dx, y + dy].map((value) => ((value + 427) / 854) * 100)
      const tile = tiles().find((entry) => column >= entry.x && column < entry.x + entry.width && row >= entry.y && row < entry.y + entry.height)
      assert.equal(tile?.href, project.href ?? ELSEWHERE, project.name)
    }
  }
})

test("no rune touches another one, and no name is covered", () => {
  const all = spots(false).flat()
  for (const a of all) for (const b of all) {
    if (a === b) continue
    const [mine, other] = [a.label!, b.label!]
    assert.ok(Math.hypot(a.x - b.x, a.y - b.y) > a.radius + b.radius + 6, `${a.project.name}, ${b.project.name}`)
    assert.ok(Math.hypot(Math.max(other.left - a.x, 0, a.x - other.right), Math.max(other.top - a.y, 0, a.y - other.bottom)) > a.radius, `${a.project.name} on the name of ${b.project.name}`)
    assert.ok(mine.right < other.left || other.right < mine.left || mine.bottom < other.top || other.bottom < mine.top, `the names of ${a.project.name} and ${b.project.name}`)
  }
})

test("only the dragons and PoliNetwork's own repositories are counted", async () => {
  fakeGitHub({ sealedVisible: true })
  const metrics = await count()
  assert.deepEqual(metrics.sealed, Object.fromEntries(DRAGONS.map(({ repo }) => [repo, 1])))
  assert.deepEqual(metrics.guild, [{ repo: "PoliNetworkOrg/web", mine: 3, total: 4 }])
})

test("a project is awake for two weeks, asleep after three months, and calm when nobody knows", () => {
  const mood = (day?: string) => moodOf({ today: "2026-12-23", touched: day ? { "me/thing": day } : {} }, "https://github.com/me/thing")
  assert.deepEqual(["2026-12-23", "2026-12-09", "2026-12-08", "2026-09-24", "2026-09-23", undefined].map(mood), ["awake", "awake", "calm", "calm", "asleep", "calm"])
  assert.equal(moodOf({ today: "2026-12-23", touched: {} }), "calm")
  assert.equal(repoOf("https://example.com/me/thing"), undefined)
})

test("the last commits are read in one go, and what cannot be seen is left out", async () => {
  fakeGitHub({ sealedVisible: true, touched: { "me/new": ["2026-12-20T10:00:00Z"], "me/untouched": [] } })
  assert.deepEqual(await lastTouched(["me/new", "me/untouched", "me/gone"], "me"), { "me/new": "2026-12-20T10:00:00Z" })
  assert.deepEqual(await lastTouched([], "me"), {})
})

test("the circle shows which projects are awake and which are asleep", () => {
  const [first, second] = PROJECTS.flatMap(({ href }) => repoOf(href) ?? [])
  const count = (metrics: typeof EMPTY, found: RegExp) => [...files(metrics)].filter(([name]) => name.endsWith("-dark.svg")).map(([, svg]) => svg.match(found)?.length ?? 0).reduce((a, b) => a + b)
  assert.equal(count(EMPTY, /class="show (quick|asleep)"/g), 0)
  const metrics = { ...EMPTY, touched: { [first]: "2026-12-22", [second]: "2025-01-01" } }
  assert.ok(count(metrics, /class="show quick"/g) > 0)
  assert.ok(count(metrics, /class="show asleep"/g) > 0)
})

test("the dragons burn with the full moon and the cat is black on Halloween", () => {
  assert.ok(isFull(moonOf("2026-12-24")) && !isFull(moonOf("2026-12-10")))
  const drawn = (today: string, name: string) => files({ ...EMPTY, today }).get(name)!
  assert.match(drawn("2026-12-24", "dragons-dark.svg"), /class="fire"/)
  assert.doesNotMatch(drawn("2026-12-10", "dragons-dark.svg"), /class="fire"/)
  assert.match(drawn("2026-10-31", "circle-top-dark.svg"), /--cat:#0a080d/)
  assert.doesNotMatch(drawn("2026-11-01", "circle-top-dark.svg"), /--cat:#0a080d/)
})

test("nothing in the circle moves without a pause, except for the cat", () => {
  for (const [name, svg] of files(EMPTY)) if (name.startsWith("circle-") && !name.startsWith("circle-top")) assert.doesNotMatch(svg, /infinite/, name)
})

test("every drawing moves a part of itself, unless it is asked to stay still", () => {
  for (const { icon: name } of [...PROJECTS, { icon: "eye" }]) {
    assert.match(icon(name, 48, false, 6), /class="alive/, name)
    assert.doesNotMatch(icon(name, 48), /alive|animation/, name)
  }
  assert.equal(motionCss(icon("boat", 48)), "")
  assert.match(motionCss(icon("boat", 48, false, 6)), /@keyframes tilt/)
})

test("every rune of the circle comes alive, on a phone too", () => {
  for (const format of ["dark", "phone"]) {
    const circle = [...files(EMPTY)].filter(([name]) => name.startsWith("circle-") && name.endsWith(`-${format}.svg`)).map(([, svg]) => svg).join("")
    const turns = new Set([...circle.matchAll(/<g class="s-(?:ink|own)"[^>]*--wait:([\d.]+)s/g)].map((match) => match[1]))
    assert.equal(turns.size, CIRCLE.flatMap((group) => group.projects).length, format)
  }
})

test("every line between two runes pulses, and only in the circle", () => {
  const circle = [...files(EMPTY)].filter(([name]) => name.startsWith("circle-") && name.endsWith("-dark.svg")).map(([, svg]) => svg).join("")
  const pulses = new Set([...circle.matchAll(/class="alive pulse" style="--wait:([\d.]+)s/g)].map((match) => match[1]))
  assert.equal(pulses.size, CIRCLE.flatMap((group) => group.projects).length)
  for (const [name, svg] of guide()) assert.doesNotMatch(svg, /\.alive\{/, name)
})

test("a picture knows every movement it uses", () => {
  for (const [name, svg] of files(EMPTY)) {
    for (const [, motion] of svg.matchAll(/class="alive (\w+)"/g)) assert.ok(svg.includes(`@keyframes ${motion}{`) && svg.includes(".alive{"), `${name}: ${motion}`)
  }
})

test("everything can be drawn from an empty history", () => {
  for (const [name, svg] of files(EMPTY)) assert.doesNotMatch(svg, /NaN|undefined|Infinity/, name)
})

test("every picture in the README exists", () => {
  const used = [...writeReadme(EMPTY).matchAll(/\.\/grimoire\/out\/([\w-]+\.svg)/g)].map((match) => match[1])
  assert.deepEqual([...new Set(used)].sort(), [...files(EMPTY).keys()].sort())
})

test("the guide shows all its pictures, and they stay the same from one day to the next", () => {
  const used = [...readFileSync(new URL("../README.md", import.meta.url), "utf8").matchAll(/\.\/out\/([\w-]+\.svg)/g)].map((match) => match[1])
  assert.deepEqual([...new Set(used)].sort(), [...guide().keys()].sort())
  for (const [name, svg] of guide()) assert.doesNotMatch(svg, /NaN|undefined|Infinity/, name)
})
