import {cn} from 'tailwind-variants'

export function ProjectAvatar({name, className}: {name: string; className?: string}) {
  return (
    <span
      aria-hidden
      className={cn(
        'bg-primary/10 text-primary flex size-4 shrink-0 items-center justify-center rounded text-[9px] font-semibold uppercase',
        className
      )}
    >
      {name.slice(0, 2)}
    </span>
  )
}
