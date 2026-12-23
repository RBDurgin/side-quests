// Selection behavior only. The page's content is rendered at build time.
const track = document.querySelector<HTMLElement>('.track')!
const panels = [...document.querySelectorAll<HTMLElement>('.panel')]
const thumbs = [...document.querySelectorAll<HTMLAnchorElement>('.thumb')]
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')

const indexOfHash = () => panels.findIndex((p) => `#${p.id}` === location.hash)

let selected = -1
/** The panel a programmatic scroll is heading to; panels passed on the way are ignored. */
let target: number | null = null

function mark(index: number): void {
  if (index === selected) return
  selected = index
  const panel = panels[index]!
  panels.forEach((p, i) => (p.inert = i !== index))
  thumbs.forEach((t, i) => {
    if (i === index) t.setAttribute('aria-current', 'true')
    else t.removeAttribute('aria-current')
  })
  document.body.style.setProperty('--accent', panel.style.getPropertyValue('--accent'))
  thumbs[index]!.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  // replaceState, so Back leaves the gallery instead of stepping through games.
  history.replaceState(null, '', `#${panel.id}`)
}

function scrollToPanel(index: number, behavior: ScrollBehavior): void {
  track.scrollTo({ left: index * track.clientWidth, behavior })
}

function select(index: number): void {
  const next = Math.max(0, Math.min(panels.length - 1, index))
  if (next === selected) return
  target = next
  mark(next)
  scrollToPanel(next, reducedMotion.matches ? 'instant' : 'smooth')
}

track.addEventListener(
  'scroll',
  () => {
    const index = Math.round(track.scrollLeft / track.clientWidth)
    if (target === null) mark(index)
    else if (index === target) target = null
  },
  { passive: true },
)

// The visitor taking over cancels a programmatic scroll.
for (const type of ['wheel', 'touchstart', 'pointerdown']) {
  track.addEventListener(type, () => (target = null), { passive: true })
}

thumbs.forEach((thumb, i) =>
  thumb.addEventListener('click', (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    select(i)
  }),
)

addEventListener('keydown', (event) => {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  const to: Record<string, number> = {
    ArrowLeft: selected - 1,
    ArrowRight: selected + 1,
    Home: 0,
    End: panels.length - 1,
  }
  const index = to[event.key]
  if (index === undefined) return
  event.preventDefault()
  select(index)
  // So that Enter plays the game now showing.
  panels[selected]!.querySelector<HTMLAnchorElement>('.play')!.focus({ preventScroll: true })
})

addEventListener('hashchange', () => {
  const index = indexOfHash()
  if (index >= 0) select(index)
})

new ResizeObserver(() => scrollToPanel(selected, 'instant')).observe(track)

const start = Math.max(0, indexOfHash())
mark(start)
scrollToPanel(start, 'instant')
