import {defineMutator, type Transaction} from '@rocicorp/zero'
import * as z from 'zod'

import type {UserAuthContext} from '../schema'
import {zql} from '../schema.gen'
import {assertIsUser} from '../util/assertions'
import {ZeroError} from '../util/errors'
import {assertProjectRole} from '../util/project-access'
import {orNotFound} from '../util/rows'

const CommentBody = z.string().trim().min(1, 'Write a comment first.').max(5000)

const ThreadStartSchema = z.object({
  id: z.uuid(),
  commentId: z.uuid(),
  keyId: z.uuid(),
  languageId: z.uuid(),
  body: CommentBody,
})

const ReplySchema = z.object({id: z.uuid(), threadId: z.uuid(), body: CommentBody})

export const comments = {
  /** Opens a thread on a key's translation in a language, with its first comment. */
  startThread: defineMutator(ThreadStartSchema, async ({ctx, tx, args}) => {
    assertIsUser(ctx)
    const key = orNotFound(await tx.run(zql.translationKey.where('id', args.keyId).one()), 'Key')
    await assertProjectRole({tx, ctx, projectId: key.projectId, required: 'viewer'})
    await assertNoOpenThread({tx, keyId: args.keyId, languageId: args.languageId})

    const organizationId = ctx.organization.id
    await tx.mutate.commentThread.insert({
      id: args.id,
      organizationId,
      projectId: key.projectId,
      keyId: args.keyId,
      languageId: args.languageId,
      resolvedAt: null,
      resolvedByUserId: null,
      // Set here so the optimistic row sorts and shows its date before the server's copy syncs.
      createdAt: Date.now(),
    })
    await insertComment({tx, ctx, id: args.commentId, projectId: key.projectId, threadId: args.id, body: args.body})
  }),

  reply: defineMutator(ReplySchema, async ({ctx, tx, args}) => {
    assertIsUser(ctx)
    const thread = await findOpenThread(tx, args.threadId)
    await assertProjectRole({tx, ctx, projectId: thread.projectId, required: 'viewer'})
    await insertComment({tx, ctx, id: args.id, projectId: thread.projectId, threadId: thread.id, body: args.body})
  }),

  resolveThread: defineMutator(z.object({id: z.uuid()}), async ({ctx, tx, args}) => {
    assertIsUser(ctx)
    const thread = await findOpenThread(tx, args.id)
    await assertProjectRole({tx, ctx, projectId: thread.projectId, required: 'viewer'})
    const now = Date.now()
    await tx.mutate.commentThread.update({
      id: thread.id,
      resolvedAt: now,
      resolvedByUserId: ctx.user.id,
      updatedAt: now,
    })
  }),
}

interface CommentInsert {
  tx: Transaction
  ctx: UserAuthContext
  id: string
  projectId: string
  threadId: string
  body: string
}

async function insertComment({tx, ctx, ...comment}: CommentInsert) {
  await tx.mutate.comment.insert({
    ...comment,
    organizationId: ctx.organization.id,
    authorUserId: ctx.user.id,
    createdAt: Date.now(),
  })
}

async function assertNoOpenThread({tx, keyId, languageId}: {tx: Transaction; keyId: string; languageId: string}) {
  const openThread = await tx.run(
    zql.commentThread.where('keyId', keyId).where('languageId', languageId).where('resolvedAt', 'IS', null).one()
  )
  if (openThread)
    throw new ZeroError('This translation already has an open thread. Resolve it before starting another.')
}

async function findOpenThread(tx: Transaction, id: string) {
  const thread = orNotFound(await tx.run(zql.commentThread.where('id', id).one()), 'Thread')
  if (thread.resolvedAt !== null) throw new ZeroError('This thread is already resolved.')
  return thread
}
