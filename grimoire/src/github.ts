import { execFileSync } from "node:child_process"
import { IGNORED, LOGIN, ORG } from "../config.ts"

/** GRIMOIRE_TOKEN can also read the private repositories named in config.ts, GITHUB_TOKEN only the public ones. */
let token = process.env.GRIMOIRE_TOKEN || process.env.GITHUB_TOKEN
const publicToken = process.env.GITHUB_TOKEN

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

type Answer<T> = { data?: T | null; errors?: { type?: string; message: string }[] }

async function graphql<T>(query: string, variables: Record<string, unknown> = {}): Promise<T> {
  token ??= execFileSync("gh", ["auth", "token"], { encoding: "utf8" }).trim()
  let lastError: unknown
  for (let attempt = 0; attempt < 5; attempt++) {
    if (attempt > 0) await sleep(1000 * 2 ** attempt)
    try {
      const response = await fetch("https://api.github.com/graphql", {
        method: "POST",
        headers: { authorization: `Bearer ${token}`, "content-type": "application/json", "user-agent": "grimoire" },
        body: JSON.stringify({ query, variables }),
        signal: AbortSignal.timeout(30_000),
      })
      if (response.status === 401 && publicToken && token !== publicToken) {
        console.warn("GRIMOIRE_TOKEN was refused, it has probably expired. Going on with public data only.")
        token = publicToken
        continue
      }
      if (!response.ok) throw new Error(`GraphQL answered ${response.status}`)
      const body = (await response.json()) as Answer<T>
      // A repository this token cannot see comes back as null plus a NOT_FOUND error, and the caller handles the null.
      const fatal = body.errors?.filter((error) => error.type !== "NOT_FOUND" && error.type !== "FORBIDDEN") ?? []
      if (fatal.length > 0 || !body.data) throw new Error(fatal[0]?.message ?? "GraphQL sent no data")
      return body.data
    } catch (error) {
      lastError = error
    }
  }
  throw lastError
}

type Page<T> = { pageInfo: { hasNextPage: boolean; endCursor: string }; nodes: T[] }

async function paginate<T>(fetchPage: (cursor: string | null) => Promise<Page<T>>): Promise<T[]> {
  const all: T[] = []
  let cursor: string | null = null
  do {
    const page: Page<T> = await fetchPage(cursor)
    all.push(...page.nodes)
    cursor = page.pageInfo.hasNextPage ? page.pageInfo.endCursor : null
  } while (cursor)
  return all
}

export async function pool<T, R>(items: T[], size: number, work: (item: T) => Promise<R>): Promise<R[]> {
  const results: R[] = []
  const queue = items.entries()
  await Promise.all(Array.from({ length: size }, async () => {
    for (const [index, item] of queue) results[index] = await work(item)
  }))
  return results
}

export async function findMe(): Promise<{ id: string; years: number[] }> {
  const { user } = await graphql<{ user: { id: string; contributionsCollection: { contributionYears: number[] } } }>(
    `query($login: String!) { user(login: $login) { id contributionsCollection { contributionYears } } }`, { login: LOGIN })
  return { id: user.id, years: user.contributionsCollection.contributionYears }
}

/** Days with their count, from the green squares of a profile page. Empty when the page is not what we expect. */
export function readSquares(html: string): Record<string, number> {
  const days = new Map([...html.matchAll(/data-date="([\d-]+)" id="([\w-]+)"/g)].map(([, day, id]) => [id, day]))
  const counts = [...html.matchAll(/for="([\w-]+)"[^>]*>(No|[\d,]+) contribution/g)]
  // A year has at least 365 squares. With fewer, or with a square without its label, the total would be wrong.
  if (days.size < 365 || counts.length !== days.size || counts.some(([, id]) => !days.has(id))) return {}
  return Object.fromEntries(counts.filter(([, , number]) => number !== "No").map(([, id, number]) => [days.get(id)!, Number(number.replace(",", ""))]))
}

/** The public list of green squares, or undefined when GitHub does not answer. */
async function profilePage(): Promise<string | undefined> {
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const response = await fetch(`https://github.com/users/${LOGIN}/contributions`, { signal: AbortSignal.timeout(20_000) })
      if (response.ok) return await response.text()
    } catch {
      // Tried again below.
    }
    if (attempt < 3) await new Promise((resolve) => setTimeout(resolve, attempt * 2000))
  }
}

/**
 * The contributions on my profile, per day. The API returns fewer than the page shows, so the page comes first. When
 * GitHub does not answer the previous count stays, and the API is for the day the markup of the page changes.
 */
export async function contributions(previous: Record<string, number> = {}): Promise<Record<string, number>> {
  const page = await profilePage()
  if (page === undefined && Object.keys(previous).length > 0) {
    console.warn("The profile page did not answer, so the contributions stay at the last count.")
    return previous
  }
  const squares = readSquares(page ?? "")
  if (Object.keys(squares).length > 0) return squares
  console.warn("The profile page could not be read, so the contributions come from the API.")

  type Week = { contributionDays: { date: string; contributionCount: number }[] }
  const { user } = await graphql<{ user: { contributionsCollection: { contributionCalendar: { weeks: Week[] } } } }>(
    `query($login: String!) { user(login: $login) { contributionsCollection { contributionCalendar {
      weeks { contributionDays { date contributionCount } } } } } }`, { login: LOGIN })
  const days = user.contributionsCollection.contributionCalendar.weeks.flatMap((week) => week.contributionDays)
  return Object.fromEntries(days.filter((day) => day.contributionCount > 0).map((day) => [day.date, day.contributionCount]))
}

type RepoNode = { nameWithOwner: string; isPrivate: boolean; isFork: boolean }
const REPO = "nameWithOwner isPrivate isFork"

/** Public repositories: mine, PoliNetwork's, and those of others where I committed. Private ones never leave here. */
export async function findPublicRepos(years: number[]): Promise<string[]> {
  const list = (kind: "user" | "organization", login: string) => paginate(async (after) =>
    (await graphql<{ owner: { repositories: Page<RepoNode> } }>(
      `query($login: String!, $after: String) { owner: ${kind}(login: $login) {
        repositories(first: 100, after: $after, privacy: PUBLIC${kind === "user" ? ", ownerAffiliations: OWNER" : ""}) {
          pageInfo { hasNextPage endCursor } nodes { ${REPO} } } } }`, { login, after })).owner.repositories)
  const elsewhere = pool(years, 3, async (year) =>
    (await graphql<{ user: { contributionsCollection: { commitContributionsByRepository: { repository: RepoNode }[] } } }>(
      `query($login: String!, $from: DateTime!, $to: DateTime!) { user(login: $login) {
        contributionsCollection(from: $from, to: $to) {
          commitContributionsByRepository(maxRepositories: 100) { repository { ${REPO} } } } } }`,
      { login: LOGIN, from: `${year}-01-01T00:00:00Z`, to: `${year}-12-31T23:59:59Z` },
    )).user.contributionsCollection.commitContributionsByRepository.map((entry) => entry.repository))

  const found = (await Promise.all([list("user", LOGIN), list("organization", ORG), elsewhere])).flat(2)
  const names = found.filter((repo) => !repo.isPrivate && !repo.isFork).map((repo) => repo.nameWithOwner)
  return [...new Set(names)].filter((name) => !IGNORED.has(name)).sort()
}

export type Commit = { sha: string; date: string }

/** My commits on the default branch, merges excluded. Undefined when the token cannot see the repository or its contents. */
export async function myCommits(repo: string, id: string): Promise<Commit[] | undefined> {
  type Node = { oid: string; authoredDate: string; parents: { totalCount: number } }
  type Data = { repository: { defaultBranchRef: { target: { history: Page<Node> } } | null } | null }
  const [owner, name] = repo.split("/")
  let visible = true
  const nodes = await paginate<Node>(async (after) => {
    const { repository } = await graphql<Data>(
      `query($owner: String!, $name: String!, $id: ID!, $after: String) { repository(owner: $owner, name: $name) {
        defaultBranchRef { target { ... on Commit { history(first: 100, after: $after, author: { id: $id }) {
          pageInfo { hasNextPage endCursor } nodes { oid authoredDate parents { totalCount } } } } } } } }`,
      { owner, name, id, after })
    if (!repository?.defaultBranchRef) visible = false
    return repository?.defaultBranchRef?.target.history ?? { pageInfo: { hasNextPage: false, endCursor: "" }, nodes: [] }
  })
  if (!visible) return undefined
  return nodes.filter((node) => node.parents.totalCount < 2).map((node) => ({ sha: node.oid, date: node.authoredDate }))
}

export type Guild = { repo: string; mine: number; total: number }

/** Merged pull requests of a repository, and how many of them are mine. */
export async function mergedPulls(repo: string): Promise<Guild> {
  const data = await graphql<{ mine: { issueCount: number }; all: { pullRequests: { totalCount: number } } }>(
    `query($mine: String!, $owner: String!, $name: String!) {
      mine: search(type: ISSUE, query: $mine) { issueCount }
      all: repository(owner: $owner, name: $name) { pullRequests(states: MERGED) { totalCount } } }`,
    { mine: `repo:${repo} is:pr is:merged author:${LOGIN}`, owner: repo.split("/")[0], name: repo.split("/")[1] })
  return { repo, mine: data.mine.issueCount, total: data.all.pullRequests.totalCount }
}
