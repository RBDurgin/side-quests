// Regenerates public/covers/ from real gameplay. The game repos must be checked out next to this
// one and served on the ports below (see README); they are only run, never changed.
//   npm run covers              all games
//   npm run covers robot-game   one game
import { mkdir } from 'node:fs/promises'
import { chromium } from '@playwright/test'
import sharp from 'sharp'

const URLS = {
  velocity: process.env.VELOCITY_URL ?? 'http://localhost:8517/',
  robot: process.env.ROBOT_URL ?? 'http://localhost:8601/',
  dealership: process.env.DEALERSHIP_URL ?? 'http://localhost:8602/',
  inspector: process.env.INSPECTOR_URL ?? 'http://localhost:8603/?debug=1',
  lazy: process.env.LAZY_URL ?? 'https://lazy-race-and-bump.vercel.app/',
}
const SIZE = { width: 1920, height: 1080 }
const OUT = new URL('../public/covers/', import.meta.url)

/** Hide everything drawn over the 3D view. */
const canvasOnly = (page) =>
  page.addStyleTag({
    content: 'body * { visibility: hidden !important } canvas { visibility: visible !important }',
  })

const shooters = {
  async 'velocity-circuit'(page) {
    // A hand-cranked frame clock: software rendering is too slow to play in real time.
    await page.addInitScript(() => {
      let queue = []
      let time = 0
      window.requestAnimationFrame = (cb) => queue.push(cb)
      window.__step = (frames) => {
        for (let i = 0; i < frames; i++) {
          time += 1000 / 60
          const due = queue
          queue = []
          for (const cb of due) cb(time)
        }
      }
    })
    await page.goto(URLS.velocity)
    await page.waitForFunction(() => window.__vc)
    await page.evaluate(() => {
      window.__vc.confirmSelect()
      const vc = window.__vc
      // Count down, then steer at a point ahead on the racing line.
      for (let f = 0; f < 320; f++) {
        const p = vc.player
        const t = vc.samples[(p.trackIdx + 9) % vc.N]
        const side = (t.x - p.pos.x) * Math.cos(p.heading) - (t.z - p.pos.z) * Math.sin(p.heading)
        vc.keys.KeyW = true
        vc.keys.KeyA = side > 0.8
        vc.keys.KeyD = side < -0.8
        window.__step(1)
      }
    })
    await canvasOnly(page)
    await page.addStyleTag({ content: '#minimap { visibility: hidden !important }' })
    await page.evaluate(() => window.__step(1))
  },

  async 'robot-game'(page) {
    await page.goto(URLS.robot)
    await page.waitForFunction(() => window.__game?.ready, undefined, { timeout: 90_000 })
    await page.getByRole('button', { name: 'Deploy', exact: true }).click()
    await page.waitForFunction(() => window.__game.world.mode === 'playing')
    await page.evaluate(() => {
      const w = window.__game.world
      w.skipTraining()
      w.setTime('noon')
      w.skyPaused = true
      w.setWeather('clear')
      // Stand just south of the first outpost so its garrison is in the shot.
      const post = w.missionOutpost
      const x = post.x - 25
      const z = post.z - 75
      w.player.teleport({ x, y: w.heightAt(x, z) + 2, z }, 0.3)
    })
    await page.waitForFunction(() => window.__game.world.enemies.length > 0, undefined, {
      timeout: 90_000,
    })
    await page.waitForTimeout(12_000)
    // The HUD is drawn inside the canvas, as a fullscreen GUI layer.
    await page.evaluate(() => {
      for (const t of window.__game.world.scene.textures) {
        if (t.rootContainer) t.rootContainer.isVisible = false
      }
    })
    await canvasOnly(page)
    await page.waitForTimeout(1500)
  },

  async 'car-dealership-simulator'(page) {
    await page.goto(URLS.dealership)
    await page.getByText('New game').click()
    await page.getByRole('radio', { name: 'Off' }).click()
    await page.getByText('Medium').first().click()
    await page.getByText("Let's go").click()
    await page.waitForTimeout(15_000)
    await page.mouse.move(SIZE.width / 2, SIZE.height / 2)
    for (let i = 0; i < 3; i++) await page.mouse.wheel(0, -200)
    await page.waitForTimeout(8000)
    await canvasOnly(page)
    await page.waitForTimeout(1000)
  },

  async 'building-inspector'(page) {
    await page.goto(URLS.inspector)
    await page.getByText('1432 Elm Street').click()
    await page.keyboard.press('Enter')
    await page.waitForFunction(() => window.game)
    await page.waitForTimeout(5000)
    await canvasOnly(page)
    // Stand in a corner of the kitchen and look across it.
    await page.evaluate(() => {
      const { camera, scene } = window.game
      // ?debug=1 is what exposes window.game; hide the outlines it also draws.
      scene.traverse((o) => {
        if (o.isLine) o.visible = false
      })
      camera.position.set(4.5, 1.65, 4.5)
      camera.rotation.set(-0.22, 0.95, 0, 'YXZ')
    })
    await page.waitForTimeout(3000)
  },

  async 'lazy-race-and-bump'(page) {
    await page.setViewportSize({ width: 1600, height: 1400 })
    await page.goto(URLS.lazy)
    await page.getByRole('radio', { name: '4', exact: true }).check()
    await page.getByRole('button', { name: 'Start game' }).click()
    // Let the bots play everyone until the pawns have spread around the board.
    await page.getByText('Full lazy mode').click()
    await page.waitForTimeout(60_000)
    const board = await page.locator('svg').first().screenshot()
    // The board is square: centre it on a 16:9 felt table, right of where the title text sits.
    const piece = await sharp(board).resize({ height: 900 }).toBuffer()
    const { width } = await sharp(piece).metadata()
    return sharp({ create: { ...SIZE, channels: 3, background: '#2b2233' } })
      .composite([{ input: piece, left: SIZE.width - width - 140, top: 40 }])
      .png()
      .toBuffer()
  },
}

const wanted = process.argv.slice(2)
await mkdir(new URL('thumbs/', OUT), { recursive: true })
const browser = await chromium.launch({
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
})
let failed = false
for (const [id, shoot] of Object.entries(shooters)) {
  if (wanted.length && !wanted.includes(id)) continue
  const page = await browser.newPage({ viewport: SIZE })
  page.setDefaultTimeout(120_000)
  try {
    const png = (await shoot(page)) ?? (await page.screenshot())
    const info = await sharp(png)
      .webp({ quality: 80 })
      .toFile(new URL(`${id}.webp`, OUT).pathname)
    await sharp(png)
      .resize(320, 180)
      .webp({ quality: 75 })
      .toFile(new URL(`thumbs/${id}.webp`, OUT).pathname)
    console.log(`${id}: ${Math.round(info.size / 1024)} KB`)
  } catch (error) {
    failed = true
    console.error(`${id}: ${error.message}`)
  }
  await page.close()
}
await browser.close()

// The link preview image: the first cover with the site name over it.
const title = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <rect width="1200" height="630" fill="#0b0c12" opacity="0.45"/>
  <g font-family="sans-serif" font-weight="800" font-style="italic" text-anchor="middle">
    <text x="600" y="320" font-size="120" fill="#ffd34d" letter-spacing="6">SIDE QUESTS</text>
    <text x="600" y="400" font-size="40" fill="#ffffff">Games by Robert Durgin</text>
  </g>
</svg>`)
await sharp(new URL('velocity-circuit.webp', OUT).pathname)
  .resize(1200, 630)
  .composite([{ input: title }])
  .png({ palette: true })
  .toFile(new URL('../og.png', OUT).pathname)

process.exit(failed ? 1 : 0)
