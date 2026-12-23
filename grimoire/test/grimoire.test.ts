import assert from "node:assert/strict"
import { afterEach, mock, test } from "node:test"

process.env.GITHUB_TOKEN = "test"
delete process.env.GRIMOIRE_TOKEN
const { DRAGONS, SEALED, WORKS } = await import("../config.ts")
const { count, lastYear, local, nightShare, peaks, starStep, tally } = await import("../src/metrics.ts")
const { moonOf } = await import("../src/moon.ts")
const { files, writeReadme } = await import("../src/readme.ts")

afterEach(() => mock.restoreAll())

const EMPTY = { today: "2026-12-23", days: {}, hours: Array<number>(24).fill(0), repos: {}, sealed: {}, guild: [] }

test("dates are read in Milan, in winter and in summer", () => {
  assert.deepEqual(local("2026-01-31T23:30:00Z"), { day: "2026-02-01", hour: 0 })
  assert.deepEqual(local("2026-07-01T22:30:00Z"), { day: "2026-07-02", hour: 0 })
})

test("a commit shared by two repositories counts once", () => {
  const shared = { sha: "a", date: "2026-05-01T10:00:00Z" }
  const { days, hours, repos } = tally([["x/one", [shared]], ["x/two", [shared, { sha: "b", date: "2026-05-03T10:00:00Z" }]]])
  assert.deepEqual(days, { "2026-05-01": 1, "2026-05-03": 1 })
  assert.equal(hours[12], 2)
  const noon = Array.from({ length: 24 }, (_, hour) => (hour === 12 ? 1 : 0))
  assert.deepEqual(repos, { "x/one": { commits: 1, last: "2026-05-01", hours: noon }, "x/two": { commits: 1, last: "2026-05-03", hours: noon } })
})

test("night goes from midnight to 6, and an empty history is not a division by zero", () => {
  const hours = Array<number>(24).fill(1)
  assert.equal(nightShare({ hours }), 0.25)
  assert.equal(nightShare(EMPTY), 0)
})

test("the year has 365 days and one peak for each month with commits", () => {
  const year = lastYear({ today: "2026-12-23", days: { "2026-12-01": 2, "2026-12-02": 5, "2026-03-04": 1, "2025-12-23": 99 } })
  assert.equal(year.length, 365)
  assert.equal(year.at(-1)!.day, "2026-12-23")
  assert.deepEqual(peaks(year).map(({ day }) => day), ["2026-03-04", "2026-12-02"])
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
function fakeGitHub({ sealedVisible, contentsVisible = true }: { sealedVisible: boolean; contentsVisible?: boolean }) {
  const repo = (nameWithOwner: string, isPrivate = false) => ({ nameWithOwner, isPrivate, isFork: false })
  const page = (nodes: unknown[]) => ({ pageInfo: { hasNextPage: false, endCursor: "" }, nodes })
  mock.method(globalThis, "fetch", async (_: string, init: { body: string }) => {
    const { query, variables } = JSON.parse(init.body)
    let data: unknown
    if (query.includes("contributionYears")) data = { user: { id: "me", contributionsCollection: { contributionYears: [2026] } } }
    else if (query.includes("commitContributionsByRepository")) data = { user: { contributionsCollection: { commitContributionsByRepository: [{ repository: repo("client/secret", true) }] } } }
    else if (query.includes("repositories(")) data = { owner: { repositories: page(variables.login === "BIA3IA" ? [repo("BIA3IA/boh-fame")] : []) } }
    else {
      const name = `${variables.owner}/${variables.name}`
      const sealed = [...DRAGONS, ...SEALED].some((entry) => entry.repo === name)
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

test("the dragons' legend stays true when commits outnumber the stars", () => {
  const crowded = { ...EMPTY, sealed: { [DRAGONS[0].repo]: 900 } }
  const stars = files(crowded).get("dragons-dark.svg")!.match(/r="(0\.[7-9]\d*|1|1\.[0-4]\d*)"/g)!
  assert.equal(stars.length, 300)
  assert.match(writeReadme(crowded), /Every small star is 3 commits/)
})

test("private commits never reach the charts, and unnamed private repositories never appear", async () => {
  fakeGitHub({ sealedVisible: true })
  const metrics = await count()
  assert.equal(metrics.sealed[DRAGONS[0].repo], 1)
  assert.deepEqual(Object.keys(metrics.repos), ["BIA3IA/boh-fame"])
  assert.deepEqual(metrics.days, { "2026-12-01": 1 })
  assert.doesNotMatch(JSON.stringify(metrics) + writeReadme(metrics), /secret/)
})

test("everything can be drawn from an empty history", () => {
  for (const [name, svg] of files(EMPTY)) assert.doesNotMatch(svg, /NaN|undefined|Infinity/, name)
})

test("every picture in the README exists, and private repositories are not linked", () => {
  const readme = writeReadme(EMPTY)
  const drawn = files(EMPTY)
  const used = [...readme.matchAll(/\.\/grimoire\/out\/([\w-]+\.svg)/g)].map((match) => match[1])
  assert.deepEqual([...new Set(used)].sort(), [...drawn.keys()].sort())
  for (const { repo } of WORKS) assert.ok(readme.includes(`href="https://github.com/${repo}"`))
  for (const { repo } of [...DRAGONS, ...SEALED]) assert.ok(!readme.includes(`github.com/${repo}`))
})
