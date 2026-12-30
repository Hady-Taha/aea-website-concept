import { onBeforeUnmount, onMounted } from 'vue'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ScrollToPlugin } from 'gsap/ScrollToPlugin'

gsap.registerPlugin(ScrollTrigger, ScrollToPlugin)

export { gsap, ScrollTrigger }

export const MOTION_OK = '(prefers-reduced-motion: no-preference)'

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * Runs `setup` once the component is mounted, but only for visitors who have not
 * asked for reduced motion. Everything created inside is scoped to `rootRef` and
 * reverted automatically when the component unmounts or the preference changes.
 *
 * Because animations are only ever created here, the page is fully visible and
 * usable without them.
 */
export function useMotion(rootRef, setup) {
  let mm

  onMounted(() => {
    mm = gsap.matchMedia(rootRef.value)
    mm.add(MOTION_OK, () => setup({ root: rootRef.value }))
  })

  onBeforeUnmount(() => mm?.revert())
}

/**
 * Scroll-triggered reveals, driven by data attributes inside `root`:
 *   data-reveal="lines"  heading lines slide up from behind their mask
 *   data-reveal="up"     fades up
 *   data-reveal="image"  photo wipes open while it settles from a slight zoom
 *   data-reveal="pop"    pops in from its speech-bubble tail
 *   data-reveal-group    reveals its [data-reveal-item] children one after another
 */
export function revealOnScroll(root) {
  const start = 'top 82%'

  root.querySelectorAll('[data-reveal="lines"]').forEach((el) => {
    gsap.from(el.querySelectorAll('.line > span'), {
      yPercent: 150,
      duration: 0.95,
      ease: 'power4.out',
      stagger: 0.11,
      scrollTrigger: { trigger: el, start, once: true },
    })
  })

  root.querySelectorAll('[data-reveal="up"]').forEach((el) => {
    gsap.from(el, {
      y: 26,
      autoAlpha: 0,
      duration: 0.8,
      ease: 'power3.out',
      clearProps: 'transform,opacity,visibility',
      scrollTrigger: { trigger: el, start, once: true },
    })
  })

  root.querySelectorAll('[data-reveal="image"]').forEach((el) => {
    const img = el.querySelector('img')
    const tl = gsap.timeline({ scrollTrigger: { trigger: el, start, once: true } })
    tl.from(el, {
      clipPath: 'inset(0% 0% 100% 0% round 28px)',
      duration: 1.1,
      ease: 'power4.inOut',
      clearProps: 'clipPath',
    })
    if (img) tl.from(img, { scale: 1.18, duration: 1.4, ease: 'power3.out' }, 0)
  })

  root.querySelectorAll('[data-reveal="pop"]').forEach((el) => {
    gsap.from(el, {
      scale: 0.6,
      autoAlpha: 0,
      duration: 0.6,
      ease: 'back.out(1.9)',
      scrollTrigger: { trigger: el, start, once: true },
    })
  })

  root.querySelectorAll('[data-reveal-group]').forEach((group) => {
    gsap.from(group.querySelectorAll('[data-reveal-item]'), {
      y: 22,
      autoAlpha: 0,
      duration: 0.65,
      ease: 'power3.out',
      stagger: 0.08,
      // Hand the transform back to CSS, so pressable items keep their hover/pressed states.
      clearProps: 'transform,opacity,visibility',
      scrollTrigger: { trigger: group, start, once: true },
    })
  })
}

/** Scrolls to an in-page section, leaving room for the floating header. */
export function scrollToSection(hash) {
  const target = hash === '#top' ? document.body : document.querySelector(hash)
  if (!target) return

  const offset = hash === '#top' ? 0 : 92

  if (prefersReducedMotion()) {
    const y = hash === '#top' ? 0 : target.getBoundingClientRect().top + window.scrollY - offset
    window.scrollTo(0, y)
  } else {
    gsap.to(window, {
      duration: 1.1,
      ease: 'power3.inOut',
      scrollTo: { y: hash === '#top' ? 0 : target, offsetY: offset, autoKill: true },
    })
  }

  if (hash !== '#top') {
    history.replaceState(null, '', hash)
    // Move keyboard focus with the scroll so the next Tab continues from the section.
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1')
    target.focus({ preventScroll: true })
  }
}
