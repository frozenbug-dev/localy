import {ArrowDown01Icon, CheckmarkCircle02Icon} from '@hugeicons/core-free-icons'
import {HugeiconsIcon} from '@hugeicons/react'
import {useQuery} from '@rocicorp/zero/react'
import {queries} from 'server/zero/queries'
import type {Comment, CommentThread} from 'server/zero/schema'
import {uuidv7} from 'uuidv7'

import {AnimatedHeight} from '#/components/blocks/animated-height'
import {ShortDate} from '#/components/blocks/short-date'
import {UserAvatar} from '#/components/blocks/user-avatar'
import {Button} from '#/components/ui/button'
import {Collapsible, CollapsibleContent, CollapsibleTrigger} from '#/components/ui/collapsible'
import {Spinner} from '#/components/ui/spinner'
import {Tooltip, TooltipContent, TooltipTrigger} from '#/components/ui/tooltip'
import {useZero} from '#/lib/zero/use-zero'

import {CommentComposer} from './comment-composer'

interface CommentThreadsProps {
  keyId: string
  languageId: string
}

/**
 * The open thread of a translation (or a composer to start one when there is none) above the resolved ones. A new
 * thread is only offered once the open one is resolved.
 */
export function CommentThreads({keyId, languageId}: CommentThreadsProps) {
  const [threads, result] = useQuery(queries.commentQueries.listThreads({keyId, languageId}))
  // As tall as an empty composer, so opening a translation without comments doesn't resize the popover.
  if (threads.length === 0 && result.type === 'unknown') {
    return (
      <div className="flex h-12 items-center justify-center">
        <Spinner />
      </div>
    )
  }

  const openThread = threads.find(thread => thread.resolvedAt === null)
  const resolvedThreads = threads.filter(thread => thread.resolvedAt !== null)

  return (
    // Mounted once loaded, so only later changes (a new comment, a growing input) animate, not the first render.
    <AnimatedHeight>
      <div className="flex flex-col divide-y">
        {openThread ? <OpenThread thread={openThread} /> : <NewThreadComposer keyId={keyId} languageId={languageId} />}
        {resolvedThreads.length > 0 && <ResolvedThreads threads={resolvedThreads} />}
      </div>
    </AnimatedHeight>
  )
}

function OpenThread({thread}: {thread: CommentThread}) {
  const {mutators, attemptMutation} = useZero()

  async function reply(body: string) {
    const saved = await attemptMutation(
      mutators.comments.reply({id: uuidv7(), threadId: thread.id, body}),
      async () => true
    )
    return saved ?? false
  }

  function resolve() {
    void attemptMutation(mutators.comments.resolveThread({id: thread.id}), async () => undefined)
  }

  return (
    <section aria-label="Open thread" className="flex flex-col divide-y">
      <div className="relative p-3 pr-10">
        <CommentList comments={thread.comments} />
        <Tooltip>
          <TooltipTrigger>
            <Button
              variant="ghost"
              size="icon-xs"
              aria-label="Resolve thread"
              className="absolute top-2 right-2"
              onPress={resolve}
            >
              <HugeiconsIcon icon={CheckmarkCircle02Icon} className="size-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Resolve thread</TooltipContent>
        </Tooltip>
      </div>
      <CommentComposer placeholder="Reply…" submitLabel="Reply" autoFocus onSubmit={reply} />
    </section>
  )
}

function NewThreadComposer({keyId, languageId}: CommentThreadsProps) {
  const {mutators, attemptMutation} = useZero()

  async function startThread(body: string) {
    const saved = await attemptMutation(
      mutators.comments.startThread({id: uuidv7(), commentId: uuidv7(), keyId, languageId, body}),
      async () => true
    )
    return saved ?? false
  }

  return <CommentComposer placeholder="Leave a comment…" submitLabel="Comment" autoFocus onSubmit={startThread} />
}

function ResolvedThreads({threads}: {threads: readonly CommentThread[]}) {
  return (
    <Collapsible className="px-3 py-2">
      <CollapsibleTrigger className="group/resolved text-muted-foreground hover:text-foreground flex w-full items-center gap-1 text-xs outline-none">
        <HugeiconsIcon
          icon={ArrowDown01Icon}
          className="size-3.5 -rotate-90 transition-transform group-aria-expanded/resolved:rotate-0"
        />
        {threads.length === 1 ? '1 resolved thread' : `${threads.length} resolved threads`}
      </CollapsibleTrigger>
      <CollapsibleContent>
        <div className="flex flex-col gap-3 pt-3">
          {threads.map(thread => (
            <section key={thread.id} aria-label="Resolved thread" className="flex flex-col gap-2 opacity-75">
              <CommentList comments={thread.comments} />
              <p className="text-muted-foreground flex items-center gap-1 text-xs">
                <HugeiconsIcon icon={CheckmarkCircle02Icon} className="size-3" />
                Resolved by {thread.resolvedBy?.name ?? 'a former member'}
                <ShortDate value={thread.resolvedAt} className="tabular-nums" />
              </p>
            </section>
          ))}
        </div>
      </CollapsibleContent>
    </Collapsible>
  )
}

function CommentList({comments}: {comments: readonly Comment[]}) {
  return (
    <ol className="flex max-h-72 flex-col gap-3 overflow-y-auto">
      {comments.map(comment => (
        <li key={comment.id} className="flex gap-2">
          <UserAvatar user={comment.author} />
          <div className="min-w-0 flex-1">
            <p className="flex items-baseline gap-1.5 text-xs">
              <span className="truncate font-medium">{comment.author?.name ?? 'Former member'}</span>
              <ShortDate value={comment.createdAt} className="text-muted-foreground shrink-0 tabular-nums" />
            </p>
            <p className="text-sm wrap-break-words whitespace-pre-wrap">{comment.body}</p>
          </div>
        </li>
      ))}
    </ol>
  )
}
