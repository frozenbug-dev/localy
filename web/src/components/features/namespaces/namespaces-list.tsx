import {Add01Icon, Delete02Icon, Edit02Icon, FolderLibraryIcon} from '@hugeicons/core-free-icons'
import {HugeiconsIcon} from '@hugeicons/react'
import {useQuery} from '@rocicorp/zero/react'
import {useNavigate, useParams} from '@tanstack/react-router'
import {queries} from 'server/zero/queries'
import type {Namespace} from 'server/zero/schema'

import type {ResourceAction} from '#/components/blocks/resource-list/resource-actions'
import {ResourceItem, ResourceItemEnd, ResourceItemName} from '#/components/blocks/resource-list/resource-item'
import {ResourceList} from '#/components/blocks/resource-list/resource-list'
import {ShortDate} from '#/components/blocks/short-date'
import {PageToolbar} from '#/components/layout/page-toolbar'
import {confirmDialog} from '#/components/shared/confirm-dialog'
import {Button} from '#/components/ui/button'
import {pluralize} from '#/lib/utils'
import {useZero} from '#/lib/zero/use-zero'

import {useCurrentProject} from '../projects/current-project'
import {namespaceDialog} from './namespace-dialog'

interface NamespaceWithKeys extends Namespace {
  keys: readonly unknown[]
}

export function NamespacesList() {
  const {project, can} = useCurrentProject()
  const params = useParams({from: '/$workspace/projects/$project'})
  const navigate = useNavigate()
  const actions = useNamespaceActions()
  const [namespaces] = useQuery(queries.namespaceQueries.listNamespaces({projectId: project.id}))
  const [keysWithoutNamespace] = useQuery(queries.namespaceQueries.listKeysWithoutNamespace({projectId: project.id}))

  function openTranslations(namespaceFilter: string) {
    void navigate({to: '/$workspace/projects/$project/translations', params, search: {ns: namespaceFilter}})
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <PageToolbar
        title="Namespaces"
        actions={
          can('maintainer') && (
            <Button size="sm" onPress={() => void namespaceDialog.open('create-namespace', {})}>
              <HugeiconsIcon icon={Add01Icon} strokeWidth={2} />
              New namespace
            </Button>
          )
        }
      />

      <ResourceList<NamespaceWithKeys>
        label="Namespaces"
        items={namespaces}
        getId={getNamespaceId}
        actions={can('maintainer') ? actions : []}
        onActivate={namespace => openTranslations(namespace.id)}
        leadingRows={
          <ResourceItem onClick={() => openTranslations('default')}>
            <NamespaceIcon />
            <ResourceItemName title="Default" description="Keys without a namespace" />
            <ResourceItemEnd>
              <KeyCount count={keysWithoutNamespace.length} />
              <span className="w-12" />
            </ResourceItemEnd>
          </ResourceItem>
        }
        renderItem={namespace => (
          <ResourceItem key={namespace.id} id={namespace.id}>
            <NamespaceIcon />
            <ResourceItemName title={<span className="font-mono">{namespace.name}</span>} />
            <ResourceItemEnd>
              <KeyCount count={namespace.keys.length} />
              <ShortDate value={namespace.createdAt} />
            </ResourceItemEnd>
          </ResourceItem>
        )}
      />

      <namespaceDialog.Viewport />
    </div>
  )
}

function getNamespaceId(namespace: NamespaceWithKeys) {
  return namespace.id
}

function NamespaceIcon() {
  return (
    <span className="bg-muted text-muted-foreground flex size-8 shrink-0 items-center justify-center rounded-md">
      <HugeiconsIcon icon={FolderLibraryIcon} strokeWidth={2} className="size-4" />
    </span>
  )
}

function KeyCount({count}: {count: number}) {
  return <span className="w-20 text-right tabular-nums">{pluralize(count, 'key')}</span>
}

function useNamespaceActions(): ResourceAction<NamespaceWithKeys>[] {
  const {mutators, attemptMutation} = useZero()

  async function deleteNamespaces(namespaces: NamespaceWithKeys[]) {
    const result = await confirmDialog.open('delete-namespaces', {
      title: `Delete ${pluralize(namespaces.length, 'namespace')}`,
      description: `Delete ${namespaces.map(namespace => namespace.name).join(', ')}? Their keys move to the default namespace.`,
      confirmLabel: 'Delete',
      variant: 'destructive',
    })
    if (result !== 'confirmed') return

    for (const namespace of namespaces) {
      await attemptMutation(mutators.namespaces.delete({id: namespace.id}), async () => undefined)
    }
  }

  return [
    {
      key: 'rename',
      label: 'Rename',
      icon: Edit02Icon,
      isAvailable: namespaces => namespaces.length === 1,
      onSelect: ([namespace]) => void namespaceDialog.open(`rename-namespace-${namespace!.id}`, {namespace}),
    },
    {key: 'delete', label: 'Delete', icon: Delete02Icon, variant: 'destructive', onSelect: deleteNamespaces},
  ]
}
