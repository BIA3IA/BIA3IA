import assert from "node:assert/strict"
import { afterEach, mock, test } from "node:test"

process.env.GITHUB_TOKEN = "test"
delete process.env.GRIMOIRE_TOKEN
const { DRAGONS, PROJECTS } = await import("../config.ts")
const { count, lastYear, local, nightShare, starStep, tally } = await import("../src/metrics.ts")
const { contributions, readSquares } = await import("../src/github.ts")
const { hasIcon } = await import("../src/icons.ts")
const { moonOf } = await import("../src/moon.ts")
const { files, writeReadme } = await import("../src/readme.ts")

const SEALED = [...DRAGONS, ...PROJECTS.filter((project) => project.sealed)]
const LINKED = PROJECTS.filter((project) => !project.sealed)

afterEach(() => mock.restoreAll())

const EMPTY = { today: "2026-12-23", days: {}, hours: Array<number>(24).fill(0), repos: {}, sealed: {}, guild: [] }

test("dates are read in Milan, in winter and in summer", () => {
  assert.deepEqual(local("2026-01-31T23:30:00Z"), { day: "2026-02-01", hour: 0 })
  assert.deepEqual(local("2026-07-01T22:30:00Z"), { day: "2026-07-02", hour: 0 })
})

test("a commit shared by two repositories counts once", () => {
  const shared = { sha: "a", date: "2026-05-01T10:00:00Z" }
  const { hours, repos } = tally([["x/one", [shared]], ["x/two", [shared, { sha: "b", date: "2026-05-03T10:00:00Z" }]]])
  assert.equal(hours[12], 2)
  assert.deepEqual(repos, { "x/one": 1, "x/two": 1 })
})

test("night goes from midnight to 6, and an empty history is not a division by zero", () => {
  const hours = Array<number>(24).fill(1)
  assert.equal(nightShare({ hours }), 0.25)
  assert.equal(nightShare(EMPTY), 0)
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
function fakeGitHub({ sealedVisible, contentsVisible = true, profile = "" }: { sealedVisible: boolean; contentsVisible?: boolean; profile?: string }) {
  const repo = (nameWithOwner: string, isPrivate = false) => ({ nameWithOwner, isPrivate, isFork: false })
  const page = (nodes: unknown[]) => ({ pageInfo: { hasNextPage: false, endCursor: "" }, nodes })
  mock.method(globalThis, "fetch", async (url: string, init: { body: string }) => {
    if (!url.startsWith("https://api.github.com/")) return new Response(profile)
    const { query, variables } = JSON.parse(init.body)
    let data: unknown
    if (query.includes("contributionYears")) data = { user: { id: "me", contributionsCollection: { contributionYears: [2026] } } }
    else if (query.includes("commitContributionsByRepository")) data = { user: { contributionsCollection: { commitContributionsByRepository: [{ repository: repo("client/secret", true) }] } } }
    else if (query.includes("contributionCalendar")) data = { user: { contributionsCollection: { contributionCalendar: { weeks: [{ contributionDays: [{ date: "2026-12-01", contributionCount: 7 }, { date: "2026-12-02", contributionCount: 0 }] }] } } } }
    else if (query.includes("repositories(")) data = { owner: { repositories: page(variables.login === "BIA3IA" ? [repo("BIA3IA/boh-fame")] : []) } }
    else {
      const name = `${variables.owner}/${variables.name}`
      const sealed = SEALED.some((entry) => entry.repo === name)
      if (sealed && !sealedVisible) return Response.json({ data: { repository: null }, errors: [{ type: "NOT_FOUND", message: "no" }] })
      if (sealed && !contentsVisible) return Response.json({ data: { repository: { defaultBranchRef: null } }, errors: [{ type: "FORBIDDEN", message: "no" }] })
      const node = { oid: name, authoredDate: "2026-12-01T10:00:00Z", parents: { totalCount: 1 } }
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

test("every project has its own drawing and its own page", () => {
  for (const { icon, name } of PROJECTS) assert.ok(hasIcon(icon), name)
  assert.equal(new Set(PROJECTS.map((project) => project.icon)).size, PROJECTS.length)
  const pages = [...files(EMPTY).keys()]
  assert.equal(pages.filter((name) => /^project-.*-dark\.svg$/.test(name)).length, PROJECTS.length)
})

test("private commits never reach the public counts, and unnamed private repositories never appear", async () => {
  fakeGitHub({ sealedVisible: true })
  const metrics = await count()
  assert.equal(metrics.sealed[DRAGONS[0].repo], 1)
  assert.deepEqual(Object.keys(metrics.repos), ["BIA3IA/boh-fame"])
  assert.equal(metrics.hours.reduce((sum, value) => sum + value, 0), 1)
  assert.doesNotMatch(JSON.stringify(metrics) + writeReadme(metrics), /secret/)
})

test("everything can be drawn from an empty history", () => {
  for (const [name, svg] of files(EMPTY)) assert.doesNotMatch(svg, /NaN|undefined|Infinity/, name)
})

test("two project cards fit in the column of a 1280 window", () => {
  const cards = [...writeReadme(EMPTY).matchAll(/out\/project-[^>]*width="(\d+)"/g)].map((card) => Number(card[1]))
  assert.equal(cards.length, PROJECTS.length)
  assert.ok(Math.max(...cards) * 2 <= 831)
})

test("every picture in the README exists, and private repositories are not linked", () => {
  const readme = writeReadme(EMPTY)
  const drawn = files(EMPTY)
  const used = [...readme.matchAll(/\.\/grimoire\/out\/([\w-]+\.svg)/g)].map((match) => match[1])
  assert.deepEqual([...new Set(used)].sort(), [...drawn.keys()].sort())
  for (const { repo } of LINKED) assert.ok(readme.includes(`href="https://github.com/${repo}"`))
  for (const { repo } of SEALED) assert.ok(!readme.includes(`github.com/${repo}`))
})
