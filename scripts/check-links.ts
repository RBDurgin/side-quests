// Confirms each play URL answers with the game we expect, not just any 200.
import { games } from '../src/games.ts'

let failed = false
for (const game of games) {
  const res = await fetch(game.playUrl, { signal: AbortSignal.timeout(20_000) })
  const title = /<title>([^<]*)<\/title>/i.exec(await res.text())?.[1] ?? ''
  const ok = res.ok && title.includes(game.pageTitle)
  failed ||= !ok
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${res.status} ${game.playUrl} "${title}"`)
}
process.exit(failed ? 1 : 0)
