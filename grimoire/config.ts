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
}

/** The colours of the circle, in src/svg.ts. The runes of one colour are joined by one star. */
export type Family = "hackathon" | "poli" | "violet" | "tommi"

type Group = {
  name: string
  family: Family
  ring: 1 | 2 | 3
  projects: Project[]
}

/** Everything in the magic circle, private projects included: of those only the name is shown. Ring 1 is the one around the moon. */
export const GROUPS: Group[] = [
  {
    name: "Hackathons", family: "hackathon", ring: 1, projects: [
      { name: "Tesseract", icon: "tesseract", href: "https://github.com/viganogabriele/fastweb-ai-hack" },
      { name: "TicketBuddy", icon: "ticket", href: "https://github.com/viganogabriele/ai-service-desk-agent" },
      { name: "StudyQuest", icon: "book", href: "https://github.com/viganogabriele/gdg2026" },
    ],
  },
  {
    name: "University", family: "poli", ring: 2, projects: [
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
    name: "Websites", family: "violet", ring: 3, projects: [
      { name: "My Website", icon: "window", href: "https://bia3ia.com" },
      { name: "Personal Design", icon: "lamp", href: "https://www.personaldesign71.com" },
      { name: "Residenza Clas Marina", icon: "boat", href: "https://residenzaclasmarina.com" },
    ],
  },
  {
    name: "Because I wanted them", family: "violet", ring: 3, projects: [
      { name: "Boh, fame.", icon: "plate", href: "https://github.com/BIA3IA/boh-fame" },
      { name: "Hair Pin", icon: "pin", href: "https://github.com/BIA3IA/hair_pin" },
      { name: "Trajecta", icon: "path", href: "https://github.com/BIA3IA/trajecta" },
      { name: "The Exam", icon: "hourglass", href: "https://github.com/BIA3IA/anxious-deadline" },
      { name: "MockMe", icon: "braces", href: "https://github.com/BIA3IA/MockMe" },
      { name: "Biaflix Nebula", icon: "reel", href: "https://github.com/BIA3IA/biaflix-nebula" },
      { name: "Spendemon", icon: "coin", href: "https://github.com/BIA3IA/spendemon" },
      { name: "Decision Box", icon: "tomb", href: "https://github.com/BIA3IA/questionable_decision_box" },
      { name: "Very Normal Place", icon: "house", href: "https://github.com/BIA3IA/very-normal-place" },
      { name: "BiancaBot", icon: "mic" },
      { name: "Storico prezzi", icon: "receipt" },
    ],
  },
  {
    name: "For Tommi", family: "tommi", ring: 3, projects: [
      { name: "tommi.exe", icon: "console" },
      { name: "tommi.txt", icon: "typewriter", href: "https://bia3ia.github.io/tommi-txt/" },
    ],
  },
]

export type DragonId = "black" | "white" | "silver"

/** The machines, also in the first ring of the circle under the name of their repository. Their repositories are private, so only the number of commits is kept. */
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

/** How many PoliNetwork repositories get a moon. */
export const MOONS = 6
