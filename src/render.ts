import type { Game } from './games.ts'

const ENTITIES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
}

export const escapeHtml = (text: string): string => text.replace(/[&<>"']/g, (c) => ENTITIES[c]!)

const e = escapeHtml

export function renderPanel(game: Game, index: number, total: number): string {
  const titleId = `${game.id}-title`
  const loading = index === 0 ? 'fetchpriority="high"' : 'loading="lazy"'
  const tags = [...game.input, ...game.stack].map((t) => `<li>${e(t)}</li>`).join('')
  const note = game.desktopOnly ? '<p class="desktop-note">Best on desktop</p>' : ''
  return `<section class="panel" id="${e(game.id)}" aria-labelledby="${e(titleId)}" style="--accent: ${e(game.accent)}; --focus: ${e(game.focus)}">
  <img class="cover" src="/covers/${e(game.id)}.webp" alt="${e(game.alt)}" width="1920" height="1080" ${loading} />
  <div class="info">
    <p class="count">${index + 1} / ${total}</p>
    <h2 id="${e(titleId)}">${e(game.title)}</h2>
    <p class="tagline">${e(game.tagline)}</p>
    <p class="description">${e(game.description)}</p>
    <ul class="tags" aria-label="Controls and technology">${tags}</ul>
    ${note}
    <p class="actions">
      <a class="play" href="${e(game.playUrl)}">Play<span class="sr-only"> ${e(game.title)}</span></a>
      <a class="source" href="${e(game.repoUrl)}">Source<span class="sr-only"> code for ${e(game.title)}</span></a>
    </p>
  </div>
</section>`
}

export function renderThumb(game: Game, index: number): string {
  const current = index === 0 ? ' aria-current="true"' : ''
  return `<li><a class="thumb" href="#${e(game.id)}" style="--accent: ${e(game.accent)}"${current}>
  <img src="/covers/thumbs/${e(game.id)}.webp" alt="" width="320" height="180" />
  <span>${e(game.title)}</span>
</a></li>`
}

export function renderPage(template: string, games: Game[]): string {
  const panels = games.map((g, i) => renderPanel(g, i, games.length)).join('\n')
  const thumbs = games.map(renderThumb).join('\n')
  // Replacer functions, so `$` in game text is not read as a replacement pattern.
  return template.replace('<!--panels-->', () => panels).replace('<!--thumbs-->', () => thumbs)
}
