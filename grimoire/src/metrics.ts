import { DRAGONS, NIGHT_ENDS, ORG, SEALED, TIME_ZONE } from "../config.ts"
import { type Commit, findMe, findPublicRepos, type Guild, mergedPulls, myCommits, pool } from "./github.ts"

export type Metrics = {
  /** Milan's date of the count, YYYY-MM-DD. */
  today: string
  /** Public commits per day, all time. */
  days: Record<string, number>
  /** Public commits per hour of the day in Milan, all time. */
  hours: number[]
  /** Public commits per repository, the day of the last one, and how they spread over the hours of the day. */
  repos: Record<string, { commits: number; last: string; hours: number[] }>
  /** Commits in the private repositories named in config.ts. */
  sealed: Record<string, number>
  guild: Guild[]
}

const clock = new Intl.DateTimeFormat("en-CA", {
  timeZone: TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hourCycle: "h23",
})

/** The day and the hour in Milan. */
export function local(date: string | Date): { day: string; hour: number } {
  const parts = Object.fromEntries(clock.formatToParts(new Date(date)).map(({ type, value }) => [type, value]))
  return { day: `${parts.year}-${parts.month}-${parts.day}`, hour: Number(parts.hour) }
}

export function addDays(day: string, amount: number): string {
  const date = new Date(`${day}T12:00:00Z`)
  date.setUTCDate(date.getUTCDate() + amount)
  return date.toISOString().slice(0, 10)
}

/** Each commit counts once, even when two repositories share history. */
export function tally(history: [string, Commit[]][]): Pick<Metrics, "days" | "hours" | "repos"> {
  const seen = new Set<string>()
  const days: Metrics["days"] = {}
  const hours = Array<number>(24).fill(0)
  const repos: Metrics["repos"] = {}
  for (const [repo, commits] of history) {
    for (const { sha, date } of commits) {
      if (seen.has(sha)) continue
      seen.add(sha)
      const { day, hour } = local(date)
      days[day] = (days[day] ?? 0) + 1
      hours[hour]++
      const entry = (repos[repo] ??= { commits: 0, last: day, hours: Array<number>(24).fill(0) })
      entry.commits++
      entry.hours[hour]++
      if (day > entry.last) entry.last = day
    }
  }
  return { days, hours, repos }
}

/** `previous` keeps the last known numbers of the private repositories when the token cannot read them. */
export async function count(previous?: Metrics): Promise<Metrics> {
  const me = await findMe()
  const names = await findPublicRepos(me.years)
  const history = await pool(names, 4, async (repo): Promise<[string, Commit[]]> => [repo, (await myCommits(repo, me.id)) ?? []])
  const counted = tally(history)

  const sealed: Metrics["sealed"] = {}
  const named = [...DRAGONS, ...SEALED].map((entry) => entry.repo)
  const counts = await pool(named, 3, async (repo) => (await myCommits(repo, me.id))?.length ?? previous?.sealed[repo])
  // Written in the order of config.ts, so the same numbers always make the same file.
  named.forEach((repo, i) => { if (counts[i] !== undefined) sealed[repo] = counts[i] })

  const guild = await pool(names.filter((repo) => repo.startsWith(`${ORG}/`)), 3, mergedPulls)
  return { today: local(new Date()).day, ...counted, sealed, guild: guild.sort((a, b) => b.mine - a.mine || a.repo.localeCompare(b.repo)) }
}

export const total = (values: number[]) => values.reduce((sum, value) => sum + value, 0)

export function nightShare({ hours }: Pick<Metrics, "hours">): number {
  return total(hours.slice(0, NIGHT_ENDS)) / Math.max(1, total(hours))
}

export type Day = { day: string; commits: number }

/** The last 365 days, oldest first, today included. */
export function lastYear({ days, today }: Pick<Metrics, "days" | "today">): Day[] {
  return Array.from({ length: 365 }, (_, index) => {
    const day = addDays(today, index - 364)
    return { day, commits: days[day] ?? 0 }
  })
}

/** The busiest day of each calendar month that has commits, in order. */
export function peaks(year: Day[]): Day[] {
  const best = new Map<string, Day>()
  for (const day of year) {
    const month = day.day.slice(0, 7)
    if (day.commits > (best.get(month)?.commits ?? 0)) best.set(month, day)
  }
  return [...best.values()]
}

/** The jump that draws an n-pointed star in one stroke. Below five points no star exists, so it is a plain polygon. */
export function starStep(points: number): number {
  const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b))
  for (let step = Math.ceil(points / 2) - 1; step > 1; step--) if (step <= points * 0.43 && gcd(points, step) === 1) return step
  return 1
}
