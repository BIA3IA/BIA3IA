/** Everything you may want to change without touching the drawing code. */

export const LOGIN = "BIA3IA"
export const ORG = "PoliNetworkOrg"
export const TIME_ZONE = "Europe/Rome"

export type Project = {
  name: string
  /** One of the drawings in src/icons.ts. */
  icon: string
  /** What a click opens. Private projects have none. */
  href?: string
  /** For my own projects, the number of its major arcana, from 0 to 21. Without one it takes the first that is free. */
  card?: number
}

/** The suits of the deck: major arcana for what is mine, swords for university, wands for hackathons, hearts for Tommi. */
export type Family = "violet" | "poli" | "hackathon" | "tommi"

type Group = {
  name: string
  family: Family
  projects: Project[]
}

/** The cards on the table, private projects included: of those only the name is shown, and they are the ones that turn over. */
export const GROUPS: Group[] = [
  {
    name: "Hackathons", family: "hackathon", projects: [
      { name: "Tesseract", icon: "tesseract", href: "https://github.com/viganogabriele/fastweb-ai-hack" },
      { name: "TicketBuddy", icon: "ticket", href: "https://github.com/viganogabriele/ai-service-desk-agent" },
      { name: "StudyQuest", icon: "book", href: "https://github.com/viganogabriele/gdg2026" },
    ],
  },
  {
    name: "University", family: "poli", projects: [
      { name: "Best Bike Paths", icon: "bike", href: "https://github.com/BIA3IA/Software-Engineering-2" },
      { name: "Codex Naturalis", icon: "cards", href: "https://github.com/Elylo15/Prova-Finale-di-ingegneria-del-Software" },
      { name: "Testbench Generator", icon: "wave", href: "https://github.com/BIA3IA/TestBench-Generator" },
      { name: "Prova di Reti", icon: "samples", href: "https://github.com/BIA3IA/Prova-Finale-di-Reti" },
      { name: "Prova di API", icon: "hexagons", href: "https://github.com/BIA3IA/Prova-Finale-di-API" },
      { name: "MyChoice", icon: "cookie", href: "https://github.com/viganogabriele/progetto-fhci" },
      { name: "EchoQuest", icon: "gamepad", href: "https://github.com/toto04/echoquest" },
    ],
  },
  {
    name: "Websites", family: "violet", projects: [
      { name: "My Website", icon: "window", card: 1, href: "https://bia3ia.com" },
      { name: "Personal Design", icon: "lamp", card: 9, href: "https://www.personaldesign71.com" },
      { name: "Residenza Clas Marina", icon: "boat", card: 19, href: "https://residenzaclasmarina.com" },
    ],
  },
  {
    name: "Because I wanted them", family: "violet", projects: [
      { name: "Boh, fame.", icon: "plate", card: 14, href: "https://github.com/BIA3IA/boh-fame" },
      { name: "Hair Pin", icon: "pin", card: 3, href: "https://github.com/BIA3IA/hair_pin" },
      { name: "Trajecta", icon: "path", card: 0, href: "https://github.com/BIA3IA/trajecta" },
      { name: "The Exam", icon: "hourglass", card: 20, href: "https://github.com/BIA3IA/anxious-deadline" },
      { name: "MockMe", icon: "braces", card: 12, href: "https://github.com/BIA3IA/MockMe" },
      { name: "Biaflix Nebula", icon: "reel", card: 17, href: "https://github.com/BIA3IA/biaflix-nebula" },
      { name: "Spendemon", icon: "coin", card: 15, href: "https://github.com/BIA3IA/spendemon" },
      { name: "Decision Box", icon: "tomb", card: 13, href: "https://github.com/BIA3IA/questionable_decision_box" },
      { name: "Very Normal Place", icon: "house", card: 16, href: "https://github.com/BIA3IA/very-normal-place" },
      { name: "BiancaBot", icon: "mic", card: 2 },
      { name: "Storico prezzi", icon: "receipt", card: 10 },
    ],
  },
  {
    name: "For Tommi", family: "tommi", projects: [
      { name: "tommi.exe", icon: "console" },
      { name: "tommi.txt", icon: "typewriter", href: "https://bia3ia.github.io/tommi-txt/" },
    ],
  },
]

export type DragonId = "black" | "white" | "silver"

/** My machines. Their repositories are private, so only the number of commits is kept. */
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

/** My public repositories become cards by themselves. Not these, which have another place or no reason to be here. */
export const IGNORED = ["BIA3IA", "bia3ia_bia3ia", "tommi-txt", "Fondamenti-Di-Informatica"]

/** How many PoliNetwork repositories get a bottle. */
export const BOTTLES = 6
