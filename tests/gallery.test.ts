import { existsSync, readFileSync, statSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { games } from '../src/games.ts'
import { escapeHtml, renderPage } from '../src/render.ts'

const file = (path: string) => new URL(`../public/${path}`, import.meta.url)

describe('games', () => {
  it('has unique ids that are safe in a URL hash', () => {
    const ids = games.map((g) => g.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const id of ids) expect(id).toMatch(/^[a-z0-9-]+$/)
  })

  it.each(games)('$title has https links, a cover and a thumbnail', (game) => {
    expect(game.playUrl).toMatch(/^https:\/\//)
    expect(game.repoUrl).toMatch(/^https:\/\/github\.com\/RBDurgin\//)
    for (const path of [`covers/${game.id}.webp`, `covers/thumbs/${game.id}.webp`]) {
      expect(existsSync(file(path)), path).toBe(true)
    }
    expect(statSync(file(`covers/${game.id}.webp`)).size).toBeLessThan(300 * 1024)
  })

  it('never links to the unrelated robot-game.vercel.app', () => {
    expect(games.map((g) => g.playUrl).join()).not.toContain('robot-game.vercel.app')
  })
})

describe('render', () => {
  it('escapes HTML', () => {
    expect(escapeHtml(`<a href="x">'&'</a>`)).toBe(
      '&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/a&gt;',
    )
  })

  it('escapes game text and keeps $ sequences literal', () => {
    const html = renderPage('<!--panels--><!--thumbs-->', [
      { ...games[0]!, title: '<script>$&</script>' },
    ])
    expect(html).not.toContain('<script>')
    expect(html).toContain('&lt;script&gt;$&amp;&lt;/script&gt;')
  })

  it('puts every game in the built template', () => {
    const template = readFileSync(new URL('../index.html', import.meta.url), 'utf8')
    const html = renderPage(template, games)
    for (const game of games) expect(html).toContain(`href="${game.playUrl}"`)
  })
})
