import { mkdir, readFile, writeFile } from "node:fs/promises"
import { join } from "node:path"
import { count, type Metrics } from "./src/metrics.ts"
import { files, writeReadme } from "./src/readme.ts"

const here = import.meta.dirname
const out = join(here, "out")
const state = join(out, "state.json")

const previous: Metrics | undefined = await readFile(state, "utf8").then(JSON.parse, () => undefined)
const cached = process.argv.includes("--cached")
if (cached && !previous) throw new Error("Nothing to redraw yet, run once without --cached")
const metrics = cached ? previous! : await count(previous)

// Everything is drawn before anything is written, so a failure leaves the last good pictures alone.
const drawings = files(metrics)
const readme = writeReadme(metrics)
await mkdir(out, { recursive: true })
for (const [name, content] of drawings) await writeFile(join(out, name), content)
await writeFile(state, `${JSON.stringify(metrics, null, 1)}\n`)
await writeFile(join(here, "..", "README.md"), readme)
console.log(`Drew ${drawings.size} pictures from ${Object.values(metrics.repos).length} public repositories`)
