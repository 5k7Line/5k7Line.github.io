import type { MouseEvent } from "react"

const DURATION = 700

/**
 * Animated scroll for links to a section, or to the top without a `#section`. CSS `scroll-behavior: smooth` is not
 * enough: browsers turn it off when the system has animations disabled.
 */
export function scrollToSection(event: MouseEvent<HTMLAnchorElement>) {
  if (event.ctrlKey || event.metaKey || event.shiftKey) return

  const { hash, href } = event.currentTarget
  const section = document.getElementById(hash.slice(1))
  if (hash && !section) return
  event.preventDefault()

  const from = scrollY
  const to = section
    ? from +
      section.getBoundingClientRect().top -
      parseFloat(getComputedStyle(section).scrollMarginTop)
    : 0
  const start = performance.now()

  // The visitor's own scrolling wins over the animation.
  const abort = new AbortController()
  for (const type of ["wheel", "touchstart", "keydown", "pointerdown"]) {
    addEventListener(type, () => abort.abort(), {
      signal: abort.signal,
      passive: true,
    })
  }

  function step() {
    if (abort.signal.aborted) return
    const t = Math.min((performance.now() - start) / DURATION, 1)
    const eased = t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2
    scrollTo(0, from + (to - from) * eased)
    if (t < 1) {
      requestAnimationFrame(step)
    } else {
      abort.abort()
      // Real navigation at the end, so keyboard focus moves to the section too.
      if (hash) location.hash = hash
      else history.replaceState(null, "", href)
    }
  }
  requestAnimationFrame(step)
}
