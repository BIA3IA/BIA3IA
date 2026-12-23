/** Everything you may want to change without touching the drawing code. */

export const LOGIN = "BIA3IA"
export const ORG = "PoliNetworkOrg"
export const TIME_ZONE = "Europe/Rome"

/** Never counted: this repository would count its own robot. */
export const IGNORED = new Set(["BIA3IA/BIA3IA"])

/** The public projects with a row, in order. The commits under them are counted, the words are written here. */
export const WORKS: { repo: string; name: string; effect: string }[] = [
  { repo: "BIA3IA/boh-fame", name: "Boh, fame.", effect: "Decides what we eat tonight from who is at the table, how much time there is and what is left in the fridge." },
  { repo: "BIA3IA/hair_pin", name: "Hair Pin", effect: "A hair clip that connects to my phone over Bluetooth, and the Android app that goes with it." },
  { repo: "BIA3IA/anxious-deadline", name: "The Exam", effect: "A countdown to the date you would rather not think about. It gets worse as the date gets closer." },
  { repo: "BIA3IA/biaflix-nebula", name: "Biaflix Nebula", effect: "Turns Jellyfin into a small dark cinema, with collections that mix films and series." },
  { repo: "BIA3IA/spendemon", name: "Spendemon", effect: "Stops you right before you buy something online and asks if you would still want it tomorrow." },
  { repo: "BIA3IA/questionable_decision_box", name: "Decision Box", effect: "Makes questionable decisions for you, then buries your overthinking in a graveyard." },
]

export type DragonId = "black" | "white" | "silver"

/**
 * Private repositories that may be named. Only their number of commits is kept, and only from the ones listed here:
 * any other private repository is dropped as soon as the API returns it.
 */
export const DRAGONS: { id: DragonId; repo: string; name: string; place: string; effect: string; agent: string }[] = [
  {
    id: "black", repo: "BIA3IA/DragoNero", name: "Red-Eyes Black Dragon", place: "Cloud server",
    effect: "Keeps my websites up, and my coding agents at work when the laptop is closed.", agent: "Dark Magician of Chaos",
  },
  {
    id: "white", repo: "BIA3IA/DragoBianco", name: "Blue-Eyes White Dragon", place: "Home server",
    effect: "A machine only agents live on. They change it by pull request, and I decide what gets in.", agent: "Dark Magician Girl",
  },
  {
    id: "silver", repo: "BIA3IA/DragoArgento", name: "Indigo-Eyes Silver Dragon", place: "Laptop",
    effect: "The one I carry around. If it dies, a script brings it back with my themes and shortcuts.", agent: "White Magician Girl",
  },
]

export const SEALED: { repo: string; name: string; effect: string }[] = [
  { repo: "BIA3IA/tommi.exe", name: "tommi.exe", effect: "A pixel art adventure on a tiny console, made as a gift for Tommi. When the story ends, the cat stays." },
  { repo: "BIA3IA/BiancaBot", name: "BiancaBot", effect: "Reads what I type on Discord out loud, in a clone of my voice." },
  { repo: "BIA3IA/bia-site", name: "bia-site", effect: "My homepage. Mostly dark, partly cat." },
]

/** Hours that count as night: from midnight up to, not including, this one. */
export const NIGHT_ENDS = 6

/** How many PoliNetwork repositories get a moon. */
export const MOONS = 6
