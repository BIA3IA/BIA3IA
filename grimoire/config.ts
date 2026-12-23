/** Everything you may want to change without touching the drawing code. */

export const LOGIN = "BIA3IA"
export const ORG = "PoliNetworkOrg"
export const TIME_ZONE = "Europe/Rome"

/** Never counted: this repository would count its own robot. */
export const IGNORED = new Set(["BIA3IA/BIA3IA"])

export type Project = {
  repo: string
  name: string
  /** One of the drawings in src/icons.ts. */
  icon: string
  /** What it does, in words a stranger understands. Two short lines at most. */
  effect: string
  /** Where it was made, when that matters. */
  event?: string
  /** Named, but not linked. Only its number of commits is kept. */
  sealed?: true
}

/** The groups in the magic circle, clockwise. Any private repository that is not here is dropped as soon as the API returns it. */
export const GROUPS: { id: string; name: string; ring: "inner" | "outer"; projects: Project[] }[] = [
  {
    id: "hackathons", name: "Hackathons", ring: "inner", projects: [
      { repo: "viganogabriele/fastweb-ai-hack", name: "Tesseract", icon: "tesseract", event: "FastwebAI Hackathon", effect: "Reads the emails shops send at closing time and works out what to restock." },
      { repo: "viganogabriele/ai-service-desk-agent", name: "TicketBuddy", icon: "ticket", event: "Swiss AI Weeks, Zurich", effect: "Reads support tickets, some wrong on purpose, and suggests who should fix what." },
      { repo: "viganogabriele/gdg2026", name: "StudyQuest", icon: "book", event: "Google GDG AI Hack, Milan", effect: "A study planner that plays like a game, built in 24 hours." },
    ],
  },
  {
    id: "mine", name: "Because I wanted them", ring: "outer", projects: [
      { repo: "BIA3IA/boh-fame", name: "Boh, fame.", icon: "plate", effect: "Italian for “dunno, hungry”. It picks dinner from what is left in the fridge." },
      { repo: "toto04/echoquest", name: "EchoQuest", icon: "gamepad", event: "With Tommi", effect: "An adventure without a screen, for blind children. You play it by ear, on our own controller." },
      { repo: "BIA3IA/hair_pin", name: "Hair Pin", icon: "pin", effect: "A hair clip with Bluetooth, and the Android app it talks to." },
      { repo: "BIA3IA/trajecta", name: "Trajecta", icon: "path", effect: "Compares your skills with the job you want and shows what is missing." },
      { repo: "BIA3IA/anxious-deadline", name: "The Exam", icon: "hourglass", effect: "A countdown that gets more anxious as the exam gets closer. Like me." },
      { repo: "BIA3IA/MockMe", name: "MockMe", icon: "braces", effect: "Fake APIs that behave like real ones, for when the backend is not ready yet." },
      { repo: "BIA3IA/biaflix-nebula", name: "Biaflix Nebula", icon: "reel", effect: "Makes my Jellyfin look like a cinema instead of a folder of films." },
      { repo: "BIA3IA/spendemon", name: "Spendemon", icon: "coin", effect: "A small demon between you and the checkout button. It asks if you really need it." },
      { repo: "BIA3IA/questionable_decision_box", name: "Decision Box", icon: "tomb", effect: "Makes your decisions for you, badly. Your overthinking gets a funeral." },
      { repo: "BIA3IA/very-normal-place", name: "Very Normal Place", icon: "house", effect: "A tiny town with my house, a coffee shop and a cat fountain. Very normal." },
    ],
  },
  {
    id: "university", name: "University", ring: "inner", projects: [
      { repo: "BIA3IA/Software-Engineering-2", name: "Best Bike Paths", icon: "bike", event: "30 cum laude", effect: "Cyclists report the state of bike paths, so the next one can pick a good road." },
      { repo: "Elylo15/Prova-Finale-di-ingegneria-del-Software", name: "Codex Naturalis", icon: "cards", event: "30 cum laude", effect: "The board game by Cranio Creations, rebuilt in Java." },
      { repo: "BIA3IA/TestBench-Generator", name: "Testbench Generator", icon: "wave", effect: "Writes the VHDL tests for Polimi's digital logic project, so you don't have to." },
      { repo: "viganogabriele/progetto-fhci", name: "Cosa accettiamo?", icon: "cookie", effect: "Why nobody reads before clicking “Accept”, and what would help." },
    ],
  },
  {
    id: "private", name: "Private, for now", ring: "outer", projects: [
      { repo: "BIA3IA/tommi.exe", name: "tommi.exe", icon: "console", sealed: true, effect: "A pixel art adventure on a tiny console, made as a gift for Tommi." },
      { repo: "BIA3IA/BiancaBot", name: "BiancaBot", icon: "mic", sealed: true, effect: "Reads my Discord messages out loud, in a clone of my voice." },
      { repo: "BIA3IA/bia-site", name: "bia-site", icon: "window", sealed: true, effect: "My homepage. It is purple, it is dark, and there is a cat." },
    ],
  },
]

export type DragonId = "black" | "white" | "silver"

/** The machines. Their repositories are private, so only the number of commits is kept. */
export const DRAGONS: { id: DragonId; repo: string; name: string; place: string; effect: string; agent: string }[] = [
  {
    id: "black", repo: "BIA3IA/DragoNero", name: "Red-Eyes Black Dragon", place: "Cloud server",
    effect: "Never sleeps, so I can. It runs my websites, and my agents keep working there when the laptop is closed.", agent: "Dark Magician of Chaos",
  },
  {
    id: "white", repo: "BIA3IA/DragoBianco", name: "Blue-Eyes White Dragon", place: "Home server",
    effect: "It sits at home and belongs to the agents. They can propose any change they like. I say yes or no.", agent: "Dark Magician Girl",
  },
  {
    id: "silver", repo: "BIA3IA/DragoArgento", name: "Indigo-Eyes Silver Dragon", place: "Laptop",
    effect: "The one I carry around. If it dies, one script brings it back with every theme and shortcut.", agent: "White Magician Girl",
  },
]

export const PROJECTS = GROUPS.flatMap((group) => group.projects)

/** Hours that count as night: from midnight up to, not including, this one. */
export const NIGHT_ENDS = 6

/** How many PoliNetwork repositories get a moon. */
export const MOONS = 6
