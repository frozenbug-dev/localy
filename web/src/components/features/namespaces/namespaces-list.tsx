import {Add01Icon, Delete02Icon, Edit02Icon} from '@hugeicons/core-free-icons'
import {HugeiconsIcon} from '@hugeicons/react'
import {useQuery} from '@rocicorp/zero/react'
import {Link, useParams} from '@tanstack/react-router'
import {queries} from 'server/zero/queries'
import type {Namespace} from 'server/zero/schema'

import {RowActionsMenu} from '#/components/blocks/row-actions-menu'
import {PageToolbar} from '#/components/layout/page-toolbar'
import {confirmDialog} from '#/components/shared/confirm-dialog'
import {Button} from '#/components/ui/button'
import {DropdownMenuItem} from '#/components/ui/dropdown-menu'
import {Table, TableBody, TableCell, TableHead, TableHeader, TableRow} from '#/components/ui/table'
import {useZero} from '#/lib/zero/use-zero'

import {useCurrentProject} from '../projects/current-project'
import {namespaceDialog} from './namespace-dialog'

export function NamespacesList() {
  const {project, can} = useCurrentProject()
  const [namespaces] = useQuery(queries.namespaceQueries.listNamespaces({projectId: project.id}))
  const [keysWithoutNamespace] = useQuery(queries.namespaceQueries.listKeysWithoutNamespace({projectId: project.id}))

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

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="px-3">Name</TableHead>
            <TableHead className="max-w-32 justify-end">Keys</TableHead>
            <TableHead className="max-w-12" />
          </TableRow>
        </TableHeader>
        <TableBody>
          <NamespaceRow name="Default" namespaceFilter="default" keyCount={keysWithoutNamespace.length} />
          {namespaces.map(namespace => (
            <NamespaceRow
              key={namespace.id}
              name={namespace.name}
              namespaceFilter={namespace.id}
              keyCount={namespace.keys.length}
              actions={can('maintainer') && <NamespaceActions namespace={namespace} />}
            />
          ))}
        </TableBody>
      </Table>

      <namespaceDialog.Viewport />
    </div>
  )
}

interface NamespaceRowProps {
  name: string
  namespaceFilter: string
  keyCount: number
  actions?: React.ReactNode
}

function NamespaceRow({name, namespaceFilter, keyCount, actions}: NamespaceRowProps) {
  const params = useParams({from: '/$workspace/projects/$project'})

  return (
    <TableRow className="h-9">
      <TableCell className="px-3">
        <Link
          to="/$workspace/projects/$project/translations"
          params={params}
          search={{ns: namespaceFilter}}
          className="font-mono hover:underline"
        >
          {name}
        </Link>
      </TableCell>
      <TableCell className="text-muted-foreground max-w-32 justify-end tabular-nums">{keyCount}</TableCell>
      <TableCell className="max-w-12 justify-end">{actions}</TableCell>
    </TableRow>
  )
}

function NamespaceActions({namespace}: {namespace: Namespace}) {
  const {mutators, attemptMutation} = useZero()

  async function deleteNamespace() {
    const result = await confirmDialog.open(`delete-namespace-${namespace.id}`, {
      title: 'Delete namespace',
      description: `Delete ${namespace.name}? Its keys move to the default namespace.`,
      confirmLabel: 'Delete',
      variant: 'destructive',
    })
    if (result !== 'confirmed') return

    await attemptMutation(mutators.namespaces.delete({id: namespace.id}), async () => undefined)
  }

  return (
    <RowActionsMenu label={`Actions for ${namespace.name}`}>
      <DropdownMenuItem onClick={() => void namespaceDialog.open(`rename-namespace-${namespace.id}`, {namespace})}>
        <HugeiconsIcon icon={Edit02Icon} />
        Rename
      </DropdownMenuItem>
      <DropdownMenuItem variant="destructive" onClick={() => void deleteNamespace()}>
        <HugeiconsIcon icon={Delete02Icon} />
        Delete
      </DropdownMenuItem>
    </RowActionsMenu>
  )
}
