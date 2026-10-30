import {Collapsible as CollapsiblePrimitive} from '@base-ui/react/collapsible'
import {AnimatePresence, motion, type HTMLMotionProps} from 'motion/react'
import {tv} from 'tailwind-variants'

const collapsible = tv({
  slots: {
    content: ['overflow-hidden'],
  },
})

function Collapsible({...props}: CollapsiblePrimitive.Root.Props) {
  return <CollapsiblePrimitive.Root data-slot="collapsible" {...props} />
}

function CollapsibleTrigger({...props}: CollapsiblePrimitive.Trigger.Props) {
  return <CollapsiblePrimitive.Trigger data-slot="collapsible-trigger" {...props} />
}

function CollapsibleContent({
  className,
  children,
  ...props
}: Omit<CollapsiblePrimitive.Panel.Props, 'className' | 'children'> & {
  className?: string
  children?: React.ReactNode
}) {
  const {content} = collapsible()
  return (
    <CollapsiblePrimitive.Panel
      data-slot="collapsible-content"
      keepMounted
      render={(panelProps, state) => (
        <AnimatePresence initial={false}>
          {state.open && (
            <motion.div
              {...(panelProps as HTMLMotionProps<'div'>)}
              className={content({className})}
              initial={{height: 0, opacity: 0}}
              animate={{height: 'auto', opacity: 1}}
              exit={{height: 0, opacity: 0}}
              transition={{duration: 0.15, ease: [0.4, 0, 0.2, 1]}}
            />
          )}
        </AnimatePresence>
      )}
      {...props}
    >
      {children}
    </CollapsiblePrimitive.Panel>
  )
}

export {Collapsible, CollapsibleTrigger, CollapsibleContent}
