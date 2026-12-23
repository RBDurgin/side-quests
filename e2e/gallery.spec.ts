import { expect, test, type Page } from '@playwright/test'
import { games } from '../src/games.ts'

let errors: string[]
test.beforeEach(({ page }) => {
  errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
})
test.afterEach(() => expect(errors).toEqual([]))

/** The given game fills the screen and is marked in the strip and the address. */
async function expectSelected(page: Page, index: number) {
  const { id } = games[index]!
  await expect(page.locator(`#${id}`)).toBeInViewport({ ratio: 0.99 })
  await expect(page.locator(`.thumb[href="#${id}"]`)).toHaveAttribute('aria-current', 'true')
  await expect(page).toHaveURL(new RegExp(`#${id}$`))
}

/** Nothing spills past the window. */
async function expectNoOverflow(page: Page) {
  const overflow = await page.evaluate(() => ({
    x: document.documentElement.scrollWidth - innerWidth,
    y: document.documentElement.scrollHeight - innerHeight,
  }))
  expect(overflow).toEqual({ x: 0, y: 0 })
}

test('arrow, Home and End keys move between games', async ({ page }) => {
  await page.goto('/')
  await expectSelected(page, 0)
  for (let i = 1; i < games.length; i++) {
    await page.keyboard.press('ArrowRight')
    await expectSelected(page, i)
    await expect(page.locator(`#${games[i]!.id} .play`)).toBeFocused()
  }
  await page.keyboard.press('ArrowRight')
  await expectSelected(page, games.length - 1)
  await page.keyboard.press('Home')
  await expectSelected(page, 0)
  await page.keyboard.press('End')
  await expectSelected(page, games.length - 1)
})

test('quick repeated presses are not lost', async ({ page }) => {
  await page.goto('/')
  await expectSelected(page, 0)
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('ArrowRight')
  await expectSelected(page, 3)
})

test('thumbnails select a game, and each panel shows its links', async ({ page }, info) => {
  await page.goto('/')
  for (const [i, game] of games.entries()) {
    await page.locator(`.thumb[href="#${game.id}"]`).click()
    await expectSelected(page, i)
    const panel = page.locator(`#${game.id}`)
    await expect(panel.locator('.play')).toHaveAttribute('href', game.playUrl)
    await expect(panel.locator('.play')).toBeInViewport({ ratio: 1 })
    await expect(panel.locator('.source')).toHaveAttribute('href', game.repoUrl)
    await expect(panel.locator('.cover')).toHaveJSProperty('complete', true)
    await expect(panel.locator('.desktop-note')).toBeVisible({
      visible: game.desktopOnly && info.project.name === 'phone',
    })
    await expectNoOverflow(page)
    await page.screenshot({ path: `test-results/shots/${info.project.name}-${game.id}.png` })
  }
})

test('scrolling the track updates the selection', async ({ page }) => {
  await page.goto('/')
  await expectSelected(page, 0)
  await page.locator('.track').evaluate((t) => t.scrollTo({ left: t.clientWidth * 2 }))
  await expectSelected(page, 2)
})

test('the hash restores a selection, and survives a resize', async ({ page }) => {
  await page.goto(`/#${games[3]!.id}`)
  await expectSelected(page, 3)
  await page.setViewportSize({ width: 700, height: 500 })
  await expectSelected(page, 3)
  await expectNoOverflow(page)
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('every game and link is still there', async ({ page }) => {
    await page.goto('/')
    for (const game of games) {
      await expect(page.locator(`a.play[href="${game.playUrl}"]`)).toHaveCount(1)
    }
    await page.locator(`.thumb[href="#${games[2]!.id}"]`).click()
    await expect(page.locator(`#${games[2]!.id}`)).toBeInViewport({ ratio: 0.99 })
  })
})
