import {DEFAULT_PROJECT_COLOR, type ProjectColor} from 'server/zero/schema'
import {tv} from 'tailwind-variants'

import {projectColorStyles} from './project-colors'

const projectAvatar = tv({
  base: 'flex shrink-0 items-center justify-center overflow-hidden font-semibold uppercase',
  variants: {
    size: {
      sm: 'size-5 rounded-[5px] text-[9px]',
      default: 'size-8 rounded-md text-xs',
      lg: 'size-16 rounded-xl text-xl',
    },
  },
  defaultVariants: {size: 'sm'},
})

export interface ProjectAvatarProject {
  name: string
  color?: ProjectColor | null
  logo?: string | null
}

interface ProjectAvatarProps {
  project: ProjectAvatarProject
  size?: 'sm' | 'default' | 'lg'
  className?: string
}

/** Square, rounded project image: the uploaded logo, or the initials on the project's color. */
export function ProjectAvatar({project, size, className}: ProjectAvatarProps) {
  const colorClasses = projectColorStyles[project.color ?? DEFAULT_PROJECT_COLOR].badge

  return (
    <span
      aria-hidden
      className={projectAvatar({size, className: [project.logo ? 'bg-muted' : colorClasses, className]})}
    >
      {project.logo ? <img src={project.logo} alt="" className="size-full object-cover" /> : project.name.slice(0, 2)}
    </span>
  )
}
