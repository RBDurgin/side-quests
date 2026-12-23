# Side Quests

Static gallery linking to Robert's games. See `README.md` for commands.

- `src/games.ts` is the only list of games. `src/render.ts` turns it into HTML at build time (via
  the plugin in `vite.config.ts`); `src/main.ts` adds selection behavior only.
- Keep the page usable without JavaScript.
- Robot Game is on GitHub Pages. `robot-game.vercel.app` belongs to someone else; never link it.
- After changing layout or selection behavior, run `npm run e2e` and look at
  `test-results/shots/` for both sizes.
