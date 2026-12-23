/**
 * GitHub ignores the links inside a picture, so the circle is cut into rows of pictures and each one has a link of its
 * own. The cuts are measured in hundredths of the page's width, because the pieces keep the same shares on every screen.
 */
export const COLUMNS = 100

/** A line of text on GitHub is 24 pixels tall: a lower row would leave a gap, on a page 293 pixels wide. */
export const SHORTEST = 9

/** How many wrong cells are worth one picture less to download, and one row less. */
const PIECE = 4
const ROW = 3

export type Tile = { x: number; y: number; width: number; height: number; href: string }

/** Where a link should answer, and how much it matters there. */
export type Target = { href: string; weight: number; covers: (x: number, y: number) => boolean }

/** Cuts the rows from `top` to `bottom` so that as little as possible of every target ends up under another link. */
export function cut(targets: Target[], top: number, bottom: number): Tile[] {
  const links = [...new Set(targets.map(({ href }) => href))]
  const rows = bottom - top
  // sums[link][column][row] is what the link wants in that column, above that row.
  const sums = links.map((href) => {
    const mine = targets.filter((target) => target.href === href)
    return Array.from({ length: COLUMNS }, (_, x) => {
      const column = [0]
      for (let y = 0; y < rows; y++) column.push(column[y] + Math.max(0, ...mine.map(({ weight, covers }) => (covers(x + 0.5, top + y + 0.5) ? weight : 0))))
      return column
    })
  })

  /** The best way to split one row, going from left to right and changing link only when it pays. */
  const split = (from: number, to: number) => {
    let costs = links.map(() => PIECE)
    const changed: { at: boolean[]; best: number }[] = []
    for (let x = 0; x < COLUMNS; x++) {
      const wanted = sums.map((link) => link[x][to] - link[x][from])
      const all = wanted.reduce((sum, value) => sum + value, 0)
      const best = costs.indexOf(Math.min(...costs))
      const at = costs.map((cost) => x > 0 && costs[best] + PIECE < cost)
      costs = costs.map((cost, link) => (at[link] ? costs[best] + PIECE : cost) + all - wanted[link])
      changed.push({ at, best })
    }
    const cost = Math.min(...costs)
    const tiles: Tile[] = []
    let link = costs.indexOf(cost)
    let end = COLUMNS
    for (let x = COLUMNS - 1; x >= 0; x--) {
      if (x > 0 && !changed[x].at[link]) continue
      tiles.unshift({ x, y: top + from, width: end - x, height: to - from, href: links[link] })
      end = x
      link = changed[x].best
    }
    return { cost, tiles }
  }

  const best: ({ cost: number; tiles: Tile[] } | undefined)[] = [{ cost: 0, tiles: [] }]
  for (let to = 1; to <= rows; to++) {
    for (let from = 0; from <= to - SHORTEST; from++) {
      const above = best[from]
      if (!above) continue
      const row = split(from, to)
      const cost = above.cost + row.cost + ROW
      if (cost < (best[to]?.cost ?? Infinity)) best[to] = { cost, tiles: [...above.tiles, ...row.tiles] }
    }
  }
  const whole = best[rows]
  if (!whole) throw new Error(`Rows need at least ${SHORTEST} hundredths`)
  return whole.tiles
}
