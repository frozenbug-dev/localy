import type {Transition} from 'motion/react'

/** A quick spring without overshoot, for elements that resize or move as content changes. */
const resizeTransition: Transition = {type: 'spring', bounce: 0, duration: 0.22}

/** Skips the animation for people who prefer reduced motion. */
export function resizeTransitionFor(prefersReducedMotion: boolean | null): Transition {
  return prefersReducedMotion ? {duration: 0} : resizeTransition
}
