import { total } from "./metrics.ts"
import { n } from "./svg.ts"

/** Where something flies: points of x, y and size around a moon at (640, 150), which close into a round. */
export type Ring = [x: number, y: number, size: number][]
type Point = { x: number; y: number; size: number; face: number; tilt: number }

/** The steps a round is made of. */
const STEPS = 170

const wrapped = <T>(list: T[], i: number) => list[(i + list.length) % list.length]
const clamp = (value: number, low: number, high: number) => Math.max(low, Math.min(high, value))

/** The round as a smooth curve through the ring, looking ahead and leaning on the way up. */
function curve(ring: Ring): Point[] {
  const raw = Array.from({ length: STEPS }, (_, i) => {
    const at = (i / STEPS) * ring.length
    const t = at % 1
    const [a, b, c, d] = [-1, 0, 1, 2].map((shift) => wrapped(ring, Math.floor(at) + shift))
    return [0, 1, 2].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t))
  })
  const kernel = Array.from({ length: 13 }, (_, i) => Math.exp(-((i - 6) ** 2) / 18))
  const weight = total(kernel)
  const soften = (list: number[][]) => list.map((entry, i) => entry.map((_, j) => total(kernel.map((k, shift) => k * wrapped(list, i + shift - 6)[j])) / weight))
  const path = soften(raw)
  const pose = soften(path.map((_, i) => {
    const [before, after] = [wrapped(path, i - 1), wrapped(path, i + 1)]
    const [dx, dy] = [(after[0] - before[0]) / 2, (after[1] - before[1]) / 2]
    return [Math.tanh(dx / 1.6), clamp(Math.atan2(dy, Math.abs(dx) + 3) * 50, -15, 15)]
  }))
  return path.map(([x, y, size], i) => ({ x, y, size, face: pose[i][0], tilt: pose[i][1] }))
}

/** The round with less time spent outside of the picture, which goes from `left` to `right`. It takes `pace` seconds when nothing is hurried. */
export function flight(ring: Ring, pace: number, left: number, right: number): { points: Point[]; seconds: number } {
  const path = curve(ring)
  const outside = ({ x, size }: Point) => Math.max(left - x, x - right) / size
  const costs = path.map((point) => 1 - 0.72 * clamp((outside(point) - 135) / 40, 0, 1))
  const whole = total(costs)
  let [step, spent] = [0, 0]
  const points = path.map((_, i) => {
    const wanted = (i / STEPS) * whole
    while (spent + costs[step] <= wanted) spent += costs[step++]
    const [from, to, share] = [path[step], wrapped(path, step + 1), (wanted - spent) / costs[step]]
    const between = (key: keyof Point) => from[key] + (to[key] - from[key]) * share
    return { x: between("x"), y: between("y"), size: between("size"), face: between("face"), tilt: between("tilt") }
  })
  return { points, seconds: (pace * whole) / STEPS }
}

const place = ({ x, y, size, face, tilt }: Point) => `translate(${n(x)}px,${n(y)}px) scale(${(size * face).toFixed(3)},${size.toFixed(3)}) rotate(${n(tilt)}deg)`

/** The round as an animation called `name`, from `start` seconds on. Who wants no motion sees the point at `still`, a share of the round. */
export function travel(name: string, { points, seconds }: ReturnType<typeof flight>, start: number, still: number): string {
  return `.${name}{transform:${place(points[Math.round(STEPS * still)])};animation:${name} ${n(seconds)}s linear -${n(start)}s infinite}@keyframes ${name}{${[...points, points[0]].map((point, i) => `${n((i / STEPS) * 100)}%{transform:${place(point)}}`).join("")}}`
}

/** Shows something only in the moments of the round when `seen` says so, in step with `travel`. */
export function reveal(name: string, { points, seconds }: ReturnType<typeof flight>, start: number, still: number, seen: (point: Point) => boolean): string {
  const look = (i: number) => `visibility:${seen(points[i % STEPS]) ? "visible" : "hidden"}`
  const turns = points.flatMap((_, i) => (i === 0 || look(i) !== look(i - 1) ? [`${n((i / STEPS) * 100)}%{${look(i)}}`] : []))
  return `.${name}{${look(Math.round(STEPS * still))};animation:${name} ${n(seconds)}s step-end -${n(start)}s infinite}@keyframes ${name}{${turns.join("")}to{${look(0)}}}`
}
