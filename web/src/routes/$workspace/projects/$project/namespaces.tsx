import {createFileRoute} from '@tanstack/react-router'

import {NamespacesList} from '#/components/features/namespaces/namespaces-list'

export const Route = createFileRoute('/$workspace/projects/$project/namespaces')({
  component: NamespacesList,
})
