import {tv} from 'tailwind-variants'

const projectAvatar = tv({
  base: 'bg-primary/10 text-primary flex shrink-0 items-center justify-center font-semibold uppercase',
  variants: {
    size: {
      sm: 'size-4 rounded text-[9px]',
      default: 'size-8 rounded-md text-xs',
    },
  },
  defaultVariants: {size: 'sm'},
})

interface ProjectAvatarProps {
  name: string
  size?: 'sm' | 'default'
  className?: string
}

/** Square, rounded project image (initials for now). */
export function ProjectAvatar({name, size, className}: ProjectAvatarProps) {
  return (
    <span aria-hidden className={projectAvatar({size, className})}>
      {name.slice(0, 2)}
    </span>
  )
}
