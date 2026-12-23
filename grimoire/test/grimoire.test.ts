import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { afterEach, mock, test } from "node:test"

process.env.GITHUB_TOKEN = "test"
delete process.env.GRIMOIRE_TOKEN
const { BOTTLES, DRAGONS, IGNORED, LOGIN, PROJECTS } = await import("../config.ts")
const { awake, count, lastYear, local, newcomers, repoOf } = await import("../src/metrics.ts")
const { contributions, lastTouched, readSquares } = await import("../src/github.ts")
const { hasIcon, icon, motionCss } = await import("../src/icons.ts")
const { isFull, moonOf } = await import("../src/moon.ts")
const { deck, places, turns } = await import("../src/cards.ts")
const { potions } = await import("../src/shelf.ts")
const { files, pictures, writeReadme } = await import("../src/readme.ts")

afterEach(() => mock.restoreAll())

const EMPTY = { today: "2026-12-23", days: {}, sealed: {}, touched: {}, fresh: [] as string[], closed: [] as string[], guild: [] as { repo: string; mine: number; total: number }[] }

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
    else if (query.includes("isArchived")) data = { user: { repositories: page([
      { nameWithOwner: `${LOGIN}/brand-new`, isFork: false, isArchived: false }, { nameWithOwner: `${LOGIN}/copied`, isFork: true, isArchived: false },
      { nameWithOwner: `${LOGIN}/retired`, isFork: false, isArchived: true }, { nameWithOwner: `${LOGIN}/${IGNORED[0]}`, isFork: false, isArchived: false },
    ]) } }
    else if (query.includes("repositories(")) data = { organization: { repositories: page([{ nameWithOwner: "PoliNetworkOrg/web", isFork: false }, { nameWithOwner: "PoliNetworkOrg/copied", isFork: true }]) } }
    else if (query.includes("issueCount")) data = { mine: { issueCount: 3 }, all: { pullRequests: { totalCount: 4 } } }
    else if (query.includes("r0: repository(")) data = Object.fromEntries([...query.matchAll(/(r\d+): repository\(owner: "(.+?)", name: "(.+?)"\)/g)].map(([, alias, owner, name]) =>
      [alias, touched[`${owner}/${name}`] === undefined ? null : { isPrivate: name.startsWith("secret"), defaultBranchRef: { target: { history: { nodes: touched[`${owner}/${name}`].map((committedDate) => ({ committedDate })) } } } }]))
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

test("only the dragons, my new repositories and PoliNetwork's own ones are counted", async () => {
  fakeGitHub({ sealedVisible: true, touched: { [`${LOGIN}/brand-new`]: ["2026-12-20T10:00:00Z"] } })
  const metrics = await count()
  assert.deepEqual(metrics.sealed, Object.fromEntries(DRAGONS.map(({ repo }) => [repo, 1])))
  assert.deepEqual(metrics.guild, [{ repo: "PoliNetworkOrg/web", mine: 3, total: 4 }])
  assert.deepEqual(metrics.fresh, [`${LOGIN}/brand-new`])
  assert.deepEqual(metrics.touched, { [`${LOGIN}/brand-new`]: "2026-12-20" })
})

test("the last commits are read in one go, and what cannot be seen is left out", async () => {
  fakeGitHub({ sealedVisible: true, touched: { "me/new": ["2026-12-20T10:00:00Z"], "me/untouched": [], "me/secret": ["2026-12-20T10:00:00Z"] } })
  assert.deepEqual(await lastTouched(["me/new", "me/untouched", "me/secret", "me/gone"], "me"), { "me/new": "2026-12-20T10:00:00Z", "me/untouched": undefined })
  assert.deepEqual(await lastTouched([], "me"), {})
})

const cards = (metrics = EMPTY) => Object.values(deck(metrics)).flat()
const tiles = (metrics = EMPTY) => pictures(metrics)
const slug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/-$/, "")
/** Six bottles, more or less full. */
const GUILD = Array.from({ length: BOTTLES + 2 }, (_, i) => ({ repo: `PoliNetworkOrg/repo-${i}`, mine: 10 * (i + 1), total: 100 }))

test("every project has its own drawing and its own card, which opens it", () => {
  for (const { icon, name } of PROJECTS) assert.ok(hasIcon(icon), name)
  assert.equal(new Set(PROJECTS.map((project) => project.icon)).size, PROJECTS.length)
  assert.equal(new Set(cards().map((card) => card.title)).size, PROJECTS.length)
  for (const { name, href } of PROJECTS) {
    const card = tiles().find((tile) => tile.name === `card-${slug(name)}`)
    assert.ok(card, name)
    if (href) assert.equal(card.href, href)
    else assert.match(card.href, /#cards-that-turn-over$/)
  }
})

/** The keyhole on the back of a card. */
const LOCK = /d="M56 87a6/

test("cards turn over by chance, never twice at once, and in the end they rest", () => {
  const all = PROJECTS.map((_, i) => turns(i + 1))
  assert.equal(new Set(all.map(String)).size, PROJECTS.length)
  const steps = all.slice(1).map(([first], i) => Math.round(first - all[i][0]))
  assert.ok(new Set(steps).size > steps.length / 2, "neighbours turn like a wave")
  for (const moments of all) {
    assert.ok(moments.length > 4 && moments[0] < 36 && moments.at(-1)! < 300)
    for (const [i, at] of moments.slice(1).entries()) assert.ok(at - moments[i] > 5)
  }
})

test("few cards move at the same time, and nothing on a card is endless", () => {
  const touched = Object.fromEntries(PROJECTS.flatMap(({ href }) => repoOf(href) ?? []).map((repo) => [repo, EMPTY.today]))
  const fresh = Array.from({ length: 7 }, (_, i) => `me/new-${i}`)
  const cards = [...files({ ...EMPTY, touched, fresh })].filter(([name]) => name.startsWith("card-") && !name.endsWith("-phone.svg")).map(([, svg]) => svg).filter((svg) => svg.includes("alive"))
  assert.equal(cards.length, PROJECTS.length + fresh.length)
  const spans = cards.flatMap((svg) => {
    assert.doesNotMatch(svg, /infinite/)
    const starts = [...svg.matchAll(/--wait:([\d.]+)s/g)].map(([, wait]) => +wait)
    const rounds = [...svg.matchAll(/calc\(var\(--wait\) \+ (\d+)s\)/g)].map(([, later]) => +later)
    assert.ok(rounds.length > 1)
    return rounds.map((later) => [Math.min(...starts) + later, Math.max(...starts) + later + 3.5])
  })
  for (const [at] of spans) assert.ok(spans.filter(([from, to]) => from <= at && at < to).length <= 6, `too many at ${at}s`)
})

test("the guide has the paragraph that private cards open", () => {
  assert.match(readFileSync(new URL("../README.md", import.meta.url), "utf8"), /^## Cards that turn over$/m)
})

test("every card turns over, and only the private ones have a lock", () => {
  const drawn = files(EMPTY)
  for (const { name, href } of PROJECTS) for (const variant of ["", "-phone"]) {
    const card = drawn.get(`card-${slug(name)}${variant}.svg`)!
    assert.match(card, /class="turn".*class="back"/s, name + variant)
    assert.equal(LOCK.test(card), !href, name + variant)
  }
})

test("only the cards with new commits have lights along the edge", () => {
  const project = PROJECTS.find(({ href }) => repoOf(href))!
  const drawn = files({ ...EMPTY, touched: { [repoOf(project.href)!]: EMPTY.today } })
  for (const { name } of PROJECTS) assert.equal(drawn.get(`card-${slug(name)}.svg`)!.includes('class="alive chase"'), name === project.name, name)
})

test("the pictures fill every row, and no row is too low for GitHub", () => {
  for (const fresh of [[], ["me/one"], ["me/one", "me/two", "me/three", "me/four", "me/five", "me/six", "me/seven"]]) for (const phone of [false, true]) {
    let filled = 0
    let height = 0
    for (const tile of pictures({ ...EMPTY, fresh, guild: GUILD })) {
      const picture = tile.draw({ phone, width: phone ? 350 : 846 })
      const share = tile.shares[phone ? 1 : 0]
      const shown = (picture.height / picture.width) * share
      if (filled === 0) height = shown
      assert.ok(Math.abs(shown - height) < 0.02, `${tile.name} is as tall as its row`)
      // A line of text is 24 px high, and a lower row would leave a gap under it.
      assert.ok(picture.height >= 24, `${tile.name} is ${picture.height} high`)
      filled += share
      assert.ok(filled < 100.001, `${tile.name} goes to a new line`)
      if (filled > 99.999) filled = 0
    }
    assert.equal(filled, 0, "the last row is not full")
  }
})

test("cards are dealt in rows as even as possible", () => {
  const rows = (count: number) => {
    const result: number[] = []
    let filled = 100
    for (const { share } of places(count, { cell: 14, most: 7 })) {
      if (filled > 99.99) { result.push(0); filled = 0 }
      result[result.length - 1]++
      filled += share
    }
    return result
  }
  assert.deepEqual([14, 15, 7, 1].map(rows), [[7, 7], [5, 5, 5], [7], [1]])
})

test("a new public repository gets a card by itself", () => {
  const known = PROJECTS.flatMap(({ href }) => repoOf(href) ?? [])
  const fresh = newcomers(["BIA3IA/very-new_thing", ...known, `${LOGIN}/${IGNORED[0]}`, DRAGONS[0].repo], known)
  assert.deepEqual(fresh, ["BIA3IA/very-new_thing"])
  const card = cards({ ...EMPTY, fresh }).find(({ project }) => project.name === "Very New Thing")
  assert.ok(card && !cards().some(({ title }) => title === card.title), "it takes an arcana nobody has")
  assert.equal(tiles({ ...EMPTY, fresh }).find(({ name }) => name === "card-very-new-thing")?.href, "https://github.com/BIA3IA/very-new_thing")
  assert.deepEqual(newcomers([`me/${PROJECTS[0].name}`, "me/a-b", "me/a_b"], []), ["me/a-b"], "two cards never have the same file")
  const arcana = (repos: string[]) => cards({ ...EMPTY, fresh: repos }).find(({ project }) => project.name === "One")?.title
  assert.equal(arcana(["me/two", "me/one"]), arcana(["me/one"]), "a newer one does not move it")
  assert.equal(newcomers(Array.from({ length: 30 }, (_, i) => `me/${i}`), []).length, 7)
})

test("a repository that becomes private loses its link and gets a lock", async () => {
  const project = PROJECTS.find(({ href }) => repoOf(href))!
  const repo = repoOf(project.href)!
  fakeGitHub({ sealedVisible: true, touched: Object.fromEntries(PROJECTS.flatMap(({ href }) => repoOf(href) ?? []).filter((name) => name !== repo).map((name) => [name, []])) })
  assert.deepEqual((await count()).closed, [repo])
  const metrics = { ...EMPTY, closed: [repo] }
  assert.ok(!writeReadme(metrics).includes(`"${project.href}"`) && writeReadme(EMPTY).includes(`"${project.href}"`))
  assert.match(files(metrics).get(`card-${slug(project.name)}.svg`)!, LOCK)
})

test("every day of the year has its star", () => {
  for (const name of ["sky.svg", "sky-phone.svg"]) assert.equal(files(EMPTY).get(name)!.match(/fill="#efe6ff" opacity/g)?.length, 365)
})

test("a card glows for two weeks after a commit", () => {
  const glows = (day?: string) => awake({ today: "2026-12-23", touched: day ? { "me/thing": day } : {} }, "https://github.com/me/thing")
  assert.deepEqual(["2026-12-23", "2026-12-09", "2026-12-08", undefined].map(glows), [true, true, false, false])
  assert.equal(awake({ today: "2026-12-23", touched: {} }), false)
  assert.equal(repoOf("https://example.com/me/thing"), undefined)
  const project = PROJECTS.find(({ href }) => repoOf(href))!
  const name = `card-${slug(project.name)}.svg`
  assert.notEqual(files({ ...EMPTY, touched: { [repoOf(project.href)!]: "2026-12-22" } }).get(name), files(EMPTY).get(name))
})

test("the bottles are the repositories where I made the most, and open them", () => {
  assert.deepEqual(potions({ guild: GUILD }).map(({ mine }) => mine), [80, 70, 60, 50, 40, 30])
  assert.equal(potions({ guild: [{ repo: "PoliNetworkOrg/none", mine: 0, total: 9 }] }).length, 0)
  assert.equal(tiles({ ...EMPTY, guild: GUILD }).find(({ name }) => name === "potion-1")?.href, "https://github.com/PoliNetworkOrg/repo-7")
})

test("the dragons burn with the full moon", () => {
  assert.ok(isFull(moonOf("2026-12-24")) && !isFull(moonOf("2026-12-10")))
  const dragons = (today: string) => files({ ...EMPTY, today }).get("dragons.svg")!
  assert.match(dragons("2026-12-24"), /class="fire"/)
  assert.doesNotMatch(dragons("2026-12-10"), /class="fire"/)
})

test("when two dragons cross in the sky the smaller one is behind", () => {
  for (const [name, svg] of files(EMPTY)) {
    if (!name.startsWith("sky")) continue
    const steps = (of: string) => [...svg.match(new RegExp(`@keyframes ${of}\\{((?:[^{}]+\\{[^{}]*\\})+)\\}`))![1].matchAll(/([\d.]+%|to)\{([^{}]*)\}/g)].map(([, at, style]) => ({ at: at === "to" ? 100 : parseFloat(at), style }))
    const copies = [...svg.matchAll(/<g class="(\w+)-fly"><g class="([\w-]+)">/g)].map(([, id, layer], order) => ({ id, order, turns: steps(layer) }))
    const flights = DRAGONS.map(({ id }) => steps(`${id}-fly`).map(({ at, style }) => {
      const [, x, y, size] = style.match(/translate\(([-\d.]+)px,([-\d.]+)px\) scale\([-\d.]+,([\d.]+)\)/)!.map(Number)
      const shown = copies.filter((copy) => copy.id === id && copy.turns.findLast((turn) => turn.at <= at)!.style === "visibility:visible")
      assert.equal(shown.length, 1, `${name}: ${id} at ${at}%`)
      return { x, y, size, order: shown[0].order }
    }))
    // The edges of the picture, where the dragons fly: they are drawn around a moon at (640, 150).
    const [, x, zoom] = svg.match(/<g transform="translate\(([-\d.]+) [-\d.]+\) scale\(([\d.]+)\)"><defs><linearGradient id="\w+-hide"/)!.map(Number)
    const [left, right] = [-x / zoom, (Number(svg.match(/viewBox="0 0 (\d+)/)![1]) - x) / zoom]
    let crossings = 0
    for (const [i, one] of flights.entries()) for (const other of flights.slice(i + 1)) for (const a of one) for (const b of other) {
      // The bodies and the roots of the wings. The tip of a tail may still end on the wrong side.
      const reach = a.size + b.size
      if (Math.abs(a.x - b.x) > 62 * reach || Math.abs(a.y - b.y) > 45 * reach) continue
      if (Math.min(a.x + 70 * a.size, b.x + 70 * b.size) < left || Math.max(a.x - 70 * a.size, b.x - 70 * b.size) > right) continue
      crossings++
      const [front, back] = a.order > b.order ? [a, b] : [b, a]
      // Nobody can tell which one is nearer when they are almost the same size.
      if (back.size > front.size * 1.2) assert.fail(`${name}: a dragon of size ${front.size} covers one of size ${back.size}`)
    }
    assert.ok(crossings > 0)
  }
})

test("every drawing moves a part of itself, unless it is asked to stay still", () => {
  for (const { icon: name } of [...PROJECTS, { icon: "eye" }]) {
    assert.match(icon(name, 48, 6), /class="alive/, name)
    assert.doesNotMatch(icon(name, 48), /alive|animation/, name)
  }
  assert.equal(motionCss(icon("boat", 48)), "")
  assert.match(motionCss(icon("boat", 48, 6)), /@keyframes tilt/)
})

test("a picture knows every movement it uses", () => {
  for (const [name, svg] of files({ ...EMPTY, guild: GUILD })) {
    for (const [, motion] of svg.matchAll(/class="alive (\w+)"/g)) assert.ok(svg.includes(`@keyframes ${motion}{`) && svg.includes(".alive{"), `${name}: ${motion}`)
  }
})

test("everything can be drawn from an empty history", () => {
  for (const metrics of [EMPTY, { ...EMPTY, guild: GUILD, fresh: ["me/one"] }]) {
    for (const [name, svg] of files(metrics)) assert.doesNotMatch(svg.replace(/base64,[^")]+/g, ""), /NaN|undefined|Infinity/, name)
  }
})

test("every picture in the README exists", () => {
  const metrics = { ...EMPTY, guild: GUILD }
  const used = [...writeReadme(metrics).matchAll(/\.\/grimoire\/out\/([\w-]+\.svg)/g)].map((match) => match[1])
  assert.deepEqual([...new Set(used)].sort(), [...files(metrics).keys()].sort())
})
