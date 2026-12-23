import { DRAGONS, NIGHT_ENDS, ORG, PROJECTS, TIME_ZONE } from "../config.ts"
import { type Commit, contributions, findMe, findPublicRepos, type Guild, mergedPulls, myCommits, pool } from "./github.ts"

export type Metrics = {
  /** Milan's date of the count, YYYY-MM-DD. */
  today: string
  /** Everything GitHub counts on my profile in the last year, per day: commits, pull requests, reviews and issues. */
  days: Record<string, number>
  /** Public commits per hour of the day in Milan, all time. */
  hours: number[]
  /** Public commits per repository, all time. */
  repos: Record<string, number>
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
export function tally(history: [string, Commit[]][]): Pick<Metrics, "hours" | "repos"> {
  const seen = new Set<string>()
  const hours = Array<number>(24).fill(0)
  const repos: Metrics["repos"] = {}
  for (const [repo, commits] of history) {
    for (const { sha, date } of commits) {
      if (seen.has(sha)) continue
      seen.add(sha)
      hours[local(date).hour]++
      repos[repo] = (repos[repo] ?? 0) + 1
    }
  }
  return { hours, repos }
}

/** `previous` keeps the last known numbers when the token cannot read a private repository or the profile page is down. */
export async function count(previous?: Metrics): Promise<Metrics> {
  const me = await findMe()
  const names = await findPublicRepos(me.years)
  const history = await pool(names, 4, async (repo): Promise<[string, Commit[]]> => [repo, (await myCommits(repo, me.id)) ?? []])
  const counted = tally(history)

  const sealed: Metrics["sealed"] = {}
  const named = [...DRAGONS, ...PROJECTS.filter((project) => project.sealed)].map((entry) => entry.repo)
  const counts = await pool(named, 3, async (repo) => (await myCommits(repo, me.id))?.length ?? previous?.sealed[repo])
  // Written in the order of config.ts, so the same numbers always make the same file.
  named.forEach((repo, i) => { if (counts[i] !== undefined) sealed[repo] = counts[i] })

  const guild = await pool(names.filter((repo) => repo.startsWith(`${ORG}/`)), 3, mergedPulls)
  return { today: local(new Date()).day, days: await contributions(previous?.days), ...counted, sealed, guild: guild.sort((a, b) => b.mine - a.mine || a.repo.localeCompare(b.repo)) }
}

export const total = (values: number[]) => values.reduce((sum, value) => sum + value, 0)

export function nightShare({ hours }: Pick<Metrics, "hours">): number {
  return total(hours.slice(0, NIGHT_ENDS)) / Math.max(1, total(hours))
}

export type Day = { day: string; count: number }

/** The last 365 days, oldest first, today included. */
export function lastYear({ days, today }: Pick<Metrics, "days" | "today">): Day[] {
  return Array.from({ length: 365 }, (_, index) => {
    const day = addDays(today, index - 364)
    return { day, count: days[day] ?? 0 }
  })
}

/** The jump that draws an n-pointed star in one stroke. Below five points no star exists, so it is a plain polygon. */
export function starStep(points: number): number {
  const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b))
  for (let step = Math.ceil(points / 2) - 1; step > 1; step--) if (step <= points * 0.43 && gcd(points, step) === 1) return step
  return 1
}
