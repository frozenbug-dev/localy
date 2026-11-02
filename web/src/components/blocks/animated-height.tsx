import {motion, useReducedMotion} from 'motion/react'
import {useLayoutEffect, useRef, useState, type PropsWithChildren} from 'react'
import {cn} from 'tailwind-variants'

import {resizeTransitionFor} from '#/lib/motion'

/** Animates its height to fit its content whenever the content grows or shrinks. */
export function AnimatedHeight({className, children}: PropsWithChildren<{className?: string}>) {
  const contentRef = useRef<HTMLDivElement>(null)
  const height = useContentHeight(contentRef)
  const prefersReducedMotion = useReducedMotion()

  return (
    <motion.div
      className={cn('overflow-hidden', className)}
      initial={false}
      animate={{height}}
      transition={resizeTransitionFor(prefersReducedMotion)}
    >
      <div ref={contentRef}>{children}</div>
    </motion.div>
  )
}

/** `auto` until the first measurement, so the content opens at its natural size instead of growing from zero. */
function useContentHeight(contentRef: React.RefObject<HTMLDivElement | null>) {
  const [height, setHeight] = useState<number | 'auto'>('auto')

  useLayoutEffect(() => {
    const content = contentRef.current
    if (!content) return

    const observer = new ResizeObserver(([entry]) => {
      if (entry) setHeight(entry.borderBoxSize[0]?.blockSize ?? content.offsetHeight)
    })
    observer.observe(content)
    return () => observer.disconnect()
  }, [contentRef])

  return height
}
