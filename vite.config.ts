import { defineConfig } from 'vitest/config'
import { games } from './src/games.ts'
import { renderPage } from './src/render.ts'

export default defineConfig({
  plugins: [
    {
      name: 'render-games',
      transformIndexHtml: {
        order: 'pre',
        handler: (html) => renderPage(html, games),
      },
    },
  ],
  test: { include: ['tests/**/*.test.ts'] },
})
