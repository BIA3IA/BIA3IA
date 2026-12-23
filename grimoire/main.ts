import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises"
import { join } from "node:path"
import { count, type Metrics } from "./src/metrics.ts"
import { guide } from "./src/guide.ts"
import { files, writeReadme } from "./src/readme.ts"

const here = import.meta.dirname
const out = join(here, "out")
const state = join(out, "state.json")

const previous: Metrics | undefined = await readFile(state, "utf8").then(JSON.parse, () => undefined)
const cached = process.argv.includes("--cached")
if (cached && !previous) throw new Error("Nothing to redraw yet, run once without --cached")
// A count saved before `touched` existed can still be drawn.
const metrics = cached ? { ...previous!, touched: previous!.touched ?? {} } : await count(previous)

// Everything is drawn before anything is written, so a failure leaves the last good pictures alone.
const drawings = new Map([...files(metrics), ...guide()])
const readme = writeReadme(metrics)
await mkdir(out, { recursive: true })
for (const [name, content] of drawings) await writeFile(join(out, name), content)
// Pictures of projects that left config.ts.
for (const name of await readdir(out)) if (name.endsWith(".svg") && !drawings.has(name)) await rm(join(out, name))
await writeFile(state, `${JSON.stringify(metrics, null, 1)}\n`)
await writeFile(join(here, "..", "README.md"), readme)
console.log(`Drew ${drawings.size} pictures`)
