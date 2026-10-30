import {projectRoles, type ProjectRole} from 'server/zero/schema'

import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from '#/components/ui/select'

export const projectRoleLabels: Record<ProjectRole, string> = {
  viewer: 'Viewer',
  translator: 'Translator',
  maintainer: 'Maintainer',
}

export const projectRoleOptions = projectRoles.map(role => ({id: role, label: projectRoleLabels[role]}))

interface ProjectRoleSelectProps {
  value: ProjectRole
  onChange: (role: ProjectRole) => void
  label: string
}

export function ProjectRoleSelect({value, onChange, label}: ProjectRoleSelectProps) {
  return (
    <Select aria-label={label} value={value} onChange={role => onChange(role as ProjectRole)}>
      <SelectTrigger size="sm" className="w-32">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {projectRoleOptions.map(option => (
          <SelectItem key={option.id} id={option.id}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
