import {tv} from 'tailwind-variants'

const workspaceAvatar = tv({
  base: 'flex shrink-0 items-center justify-center bg-primary/15 font-semibold text-primary uppercase',
  variants: {
    size: {
      sm: 'size-5 rounded-[5px] text-[10px]',
      default: 'size-8 rounded-md text-sm',
    },
  },
  defaultVariants: {size: 'default'},
})

/** A workspace's first letter on a soft brand tile (workspaces have no logo yet). */
export function WorkspaceAvatar({name, size}: {name: string; size?: 'sm' | 'default'}) {
  return (
    <span aria-hidden className={workspaceAvatar({size})}>
      {name.trim().charAt(0)}
    </span>
  )
}
