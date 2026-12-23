import { DRAGONS, IGNORED, LOGIN, PROJECTS, TIME_ZONE } from "../config.ts"
import { contributions, type Guild, guildRepos, lastTouched, mergedPulls, myCommits, myId, myRepos, pool } from "./github.ts"

export type Metrics = {
  /** Milan's date of the count, YYYY-MM-DD. */
  today: string
  /** Everything GitHub counts on my profile in the last year, per day: commits, pull requests, reviews and issues. */
  days: Record<string, number>
  /** Commits in the repositories of the dragons, which are private. */
  sealed: Record<string, number>
  guild: Guild[]
  /** The day of my last commit in the public repositories of the cards. */
  touched: Record<string, string>
  /** My public repositories that config.ts does not know, newest first. */
  fresh: string[]
  /** The repositories of config.ts that a stranger cannot open. Their cards are private, whatever config.ts says. */
  closed: string[]
}

const clock = new Intl.DateTimeFormat("en-CA", {
  timeZone: TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit",
})

/** The day in Milan, YYYY-MM-DD. */
export function local(date: string | Date): string {
  const parts = Object.fromEntries(clock.formatToParts(new Date(date)).map(({ type, value }) => [type, value]))
  return `${parts.year}-${parts.month}-${parts.day}`
}

export function addDays(day: string, amount: number): string {
  const date = new Date(`${day}T12:00:00Z`)
  date.setUTCDate(date.getUTCDate() + amount)
  return date.toISOString().slice(0, 10)
}

/** `previous` keeps the last known numbers when the token cannot read a private repository or the profile page is down. */
export async function count(previous?: Metrics): Promise<Metrics> {
  const me = await myId()
  const sealed: Metrics["sealed"] = {}
  const named = DRAGONS.map((entry) => entry.repo)
  const counts = await pool(named, 3, async (repo) => (await myCommits(repo, me)) ?? previous?.sealed[repo])
  // Written in the order of config.ts, so the same numbers always make the same file.
  named.forEach((repo, i) => { if (counts[i] !== undefined) sealed[repo] = counts[i] })

  const known = PROJECTS.flatMap(({ href }) => repoOf(href) ?? [])
  const fresh = newcomers(await myRepos(), known)
  const open = [...known, ...fresh]
  const dates = await lastTouched(open, me)
  const closed = known.filter((repo) => !(repo in dates))
  const touched = Object.fromEntries(open.flatMap((repo) => (dates[repo] ? [[repo, local(dates[repo])]] : [])))

  const guild = await pool(await guildRepos(), 3, mergedPulls)
  return { today: local(new Date()), days: await contributions(previous?.days), sealed, touched, fresh, closed, guild: guild.sort((a, b) => b.mine - a.mine || a.repo.localeCompare(b.repo)) }
}

/** The repository behind a link, when it is one. */
export const repoOf = (href?: string) => href?.match(/^https:\/\/github\.com\/([^/]+\/[^/?]+)$/)?.[1]

/** The name of a card in the name of its file. */
export const slug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")

/** The new ones, a handful at most: there are 22 major arcana and most are taken. Two cards never share a name, or they would share a picture. */
export function newcomers(repos: string[], known: string[]): string[] {
  const elsewhere = new Set([...known, ...DRAGONS.map(({ repo }) => repo), ...IGNORED.map((name) => `${LOGIN}/${name}`)].map((repo) => repo.toLowerCase()))
  const names = new Set(PROJECTS.map(({ name }) => slug(name)))
  return repos.filter((repo) => {
    const name = slug(repo.split("/")[1])
    if (elsewhere.has(repo.toLowerCase()) || names.has(name)) return false
    names.add(name)
    return true
  }).slice(0, 7)
}

/** For two weeks after my last commit. Never for the private projects, which have no date. */
export const awake = ({ touched, today }: Pick<Metrics, "touched" | "today">, href?: string) => (touched[repoOf(href) ?? ""] ?? "") >= addDays(today, -14)

export const total = (values: number[]) => values.reduce((sum, value) => sum + value, 0)

export type Day = { day: string; count: number }

/** The last 365 days, oldest first, today included. */
export function lastYear({ days, today }: Pick<Metrics, "days" | "today">): Day[] {
  return Array.from({ length: 365 }, (_, index) => {
    const day = addDays(today, index - 364)
    return { day, count: days[day] ?? 0 }
  })
}
