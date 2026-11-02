import {DEFAULT_NAMESPACE_COLOR, DEFAULT_NAMESPACE_ICON, type Namespace} from 'server/zero/schema'
import {cn} from 'tailwind-variants'

import {IconTile} from '#/components/blocks/appearance/icon-tile'
import {namespaceIconOptions} from '#/components/blocks/appearance/namespace-icons'

interface NamespaceIconProps {
  /** `null` is the default namespace (keys without one). */
  namespace: Pick<Namespace, 'icon' | 'color'> | null | undefined
  size?: 'xs' | 'sm' | 'default'
  className?: string
}

export function NamespaceIcon({namespace, size, className}: NamespaceIconProps) {
  const icon = namespaceIconOptions[namespace?.icon ?? DEFAULT_NAMESPACE_ICON] ?? namespaceIconOptions.folder

  return (
    <IconTile icon={icon.icon} color={namespace?.color ?? DEFAULT_NAMESPACE_COLOR} size={size} className={className} />
  )
}

interface NamespaceLabelProps {
  namespace: Pick<Namespace, 'icon' | 'color' | 'name'> | null | undefined
  /** Shown for the default namespace (`null`), e.g. "Default". */
  defaultLabel?: string
  className?: string
}

/** A namespace's icon and name on one line, e.g. in select options and badges. */
export function NamespaceLabel({namespace, defaultLabel = 'Default', className}: NamespaceLabelProps) {
  return (
    <span className={cn('flex min-w-0 items-center gap-1.5', className)}>
      <NamespaceIcon namespace={namespace} size="xs" />
      <span className="truncate">{namespace?.name ?? defaultLabel}</span>
    </span>
  )
}
