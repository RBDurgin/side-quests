# Side Quests

A game-select screen for the browser games I build on the side. Vite and TypeScript, no UI
framework. The page is rendered at build time, so every game and link works without JavaScript.

```sh
npm install
npm run dev          # http://localhost:5173
npm run check        # lint, format check, unit tests, build, browser tests
npm run check-links  # does each play URL still serve the right game?
```

The first browser test run needs `npx playwright install chromium`.

## Adding a game

1. Add an entry to `src/games.ts`.
2. Add `public/covers/<id>.webp` (1920×1080, under 300 KB) and
   `public/covers/thumbs/<id>.webp` (320×180). Either drop them in by hand, or add a shooter to
   `scripts/capture-covers.mjs` and run `npm run covers <id>`.
3. Run `npm run check` and `npm run check-links`.

## Refreshing covers

`npm run covers` drives the real games. Check the other game repos out next to this one and serve
each from its own folder, then run it (the board game is shot from its live site):

```sh
(cd ../3d-game && python3 -m http.server 8517)
(cd ../robot-game && npx vite --port 8601)
(cd ../car-dealership-simulator && npx vite --port 8602)
(cd ../inspector-game && npx vite --port 8603)
```

Look at each picture before committing it: the scripts depend on each game's internals.

## Hosting

Import the repo at [vercel.com/new](https://vercel.com/new). Vercel detects Vite; no settings are
needed. Once the address is known, make the `og:image` URL in `index.html` absolute, since some
link previewers ignore relative ones.
