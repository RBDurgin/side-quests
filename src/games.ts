/** The gallery's one list of games. Add a game here, then add its cover (see README). */
export interface Game {
  /** Used as the URL hash and the cover file name. */
  id: string
  title: string
  tagline: string
  description: string
  playUrl: string
  /** Text expected in the live page's <title>; `npm run check-links` verifies it. */
  pageTitle: string
  repoUrl: string
  stack: string[]
  input: string[]
  desktopOnly: boolean
  /** Theme color; must stay readable as large text and behind dark button text. */
  accent: string
  /** CSS object-position, for when the cover is cropped on narrow screens. */
  focus: string
  alt: string
}

const repo = (name: string) => `https://github.com/RBDurgin/${name}`

export const games: Game[] = [
  {
    id: 'velocity-circuit',
    title: 'Velocity Circuit',
    tagline: 'Start at the back. Finish in front.',
    description:
      'A 3D arcade racer against four AI drivers, with drifting, nitro and changing weather. Everything on the track is generated in code.',
    playUrl: 'https://3d-car-game-nine.vercel.app',
    pageTitle: 'Velocity Circuit',
    repoUrl: repo('3d-car-game'),
    stack: ['Three.js', 'JavaScript'],
    input: ['Keyboard', 'Touch'],
    desktopOnly: false,
    accent: '#ffd34d',
    focus: '50% 60%',
    alt: 'A red race car chasing four rivals down a tree-lined circuit',
  },
  {
    id: 'robot-game',
    title: 'Robot Game',
    tagline: 'Pick a side, or none.',
    description:
      'Open-world mech combat across four biomes where four factions are at war. Pilot a light, medium or heavy suit and salvage what you destroy.',
    playUrl: 'https://rbdurgin.github.io/robot-game/',
    pageTitle: 'Robot Game',
    repoUrl: repo('robot-game'),
    stack: ['Babylon.js', 'TypeScript'],
    input: ['Keyboard and mouse', 'Gamepad'],
    desktopOnly: true,
    accent: '#ff9a4d',
    focus: '38% 60%',
    alt: 'An orange combat mech advancing on an enemy outpost',
  },
  {
    id: 'car-dealership-simulator',
    title: 'Car Dealership Simulator',
    tagline: 'Every customer is a sale waiting to happen.',
    description:
      'Run a car lot day by day: greet customers, close deals, hire staff and keep the inventory shining.',
    playUrl: 'https://car-dealership-simulator.vercel.app',
    pageTitle: 'Car Dealership Simulator',
    repoUrl: repo('car-dealership-simulator'),
    stack: ['React Three Fiber', 'TypeScript'],
    input: ['Mouse', 'Keyboard', 'Touch'],
    desktopOnly: false,
    accent: '#6fd7ff',
    focus: '50% 50%',
    alt: 'A salesman on a low-poly car lot next to the sales office',
  },
  {
    id: 'building-inspector',
    title: 'Building Inspector',
    tagline: 'Pass it, or cite it.',
    description:
      'Walk a jobsite in first person, use your tools to find hidden defects, cite the violations and submit your report.',
    playUrl: 'https://inspector-game.vercel.app',
    pageTitle: 'Building Inspector',
    repoUrl: repo('inspector-game'),
    stack: ['Three.js', 'TypeScript'],
    input: ['Keyboard and mouse'],
    desktopOnly: true,
    accent: '#b6e35a',
    focus: '55% 50%',
    alt: 'A kitchen under inspection, with a contractor in a hard hat standing by',
  },
  {
    id: 'lazy-race-and-bump',
    title: 'Lazy Race and Bump',
    tagline: 'Pawns nap. Couches are comfy.',
    description:
      'A quick race-and-bump board game against Easy, Medium or Hard bots, with replays you can share as a link.',
    playUrl: 'https://lazy-race-and-bump.vercel.app',
    pageTitle: 'Lazy Race and Bump',
    repoUrl: repo('lazy-race-and-bump'),
    stack: ['React', 'SVG', 'TypeScript'],
    input: ['Mouse', 'Touch'],
    desktopOnly: false,
    accent: '#ff8fa8',
    focus: '90% 50%',
    alt: 'A square board with colored pawns, slides and couches',
  },
]
