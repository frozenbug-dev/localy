import {randomUUID} from 'node:crypto'

import {mustGetMutator, mustGetQuery} from '@rocicorp/zero'
import {zeroDrizzle} from '@rocicorp/zero/server/adapters/drizzle'
import {and, eq} from 'drizzle-orm'
import {beforeAll, describe, expect, test} from 'vitest'

import {db} from '../../src/db/client'
import * as t from '../../src/db/schema'
import type {ProjectRole} from '../../src/db/tables/project-roles'
import {Zero} from '../../src/verticals/zero'
import {queries} from '../../src/zero/queries'
import {schema, type UserAuthContext} from '../../src/zero/schema'
import {ZeroForbidden} from '../../src/zero/util/errors'
import {createTestUser, type TestUser} from '../helpers/auth'

const zeroDatabase = zeroDrizzle(schema, db)

function runMutator(ctx: UserAuthContext, {name, args}: {name: string; args: Record<string, unknown>}) {
  const mutator = mustGetMutator(Zero.serverMutators, name)
  return zeroDatabase.transaction(tx => mutator.fn({tx, ctx, args}))
}

function runQuery(ctx: UserAuthContext, {name, args}: {name: string; args?: Record<string, unknown>}) {
  const query = mustGetQuery(queries, name)
  return zeroDatabase.transaction(tx => tx.run(query.fn({ctx, args})))
}

describe('projects', () => {
  const organizationId = randomUUID()
  const projectId = randomUUID()
  const baseLanguageId = randomUUID()
  /** The translator's language: translators can't be assigned the base language, which is the source text. */
  const spanishId = randomUUID()
  let admin: UserAuthContext
  let translator: UserAuthContext
  let outsider: UserAuthContext

  beforeAll(async () => {
    await db.insert(t.organization).values({id: organizationId, name: 'Acme', slug: `acme-${organizationId}`})
    admin = await createWorkspaceUser('owner')
    translator = await createWorkspaceUser('member')
    outsider = await createWorkspaceUser('member')

    await runMutator(admin, {
      name: 'projects.create',
      args: {
        id: projectId,
        name: 'Mobile app',
        slug: 'mobile-app',
        creatorProjectMemberId: randomUUID(),
        baseLanguage: {id: baseLanguageId, code: 'en', name: 'English'},
      },
    })
    await runMutator(admin, {name: 'languages.create', args: {id: spanishId, projectId, code: 'es', name: 'Spanish'}})
    await addProjectMember(translator, {role: 'translator', languageIds: [spanishId]})
  })

  test('creating a project makes the creator its maintainer and adds the base language', async () => {
    const [membership] = await db
      .select()
      .from(t.projectMember)
      .where(and(eq(t.projectMember.projectId, projectId), eq(t.projectMember.userId, admin.user.id)))
    const [language] = await db.select().from(t.language).where(eq(t.language.id, baseLanguageId))

    expect(membership?.role).toBe('maintainer')
    expect(language).toMatchObject({code: 'en', isBase: true})
  })

  test('a translator can set translations but not create keys', async () => {
    const keyId = randomUUID()
    await runMutator(admin, {name: 'translationKeys.create', args: {id: keyId, projectId, name: 'checkout.pay'}})

    await runMutator(translator, {
      name: 'translations.set',
      args: {
        id: randomUUID(),
        keyId,
        languageId: spanishId,
        value: 'Pagar',
      },
    })

    await expect(
      runMutator(translator, {
        name: 'translationKeys.create',
        args: {id: randomUUID(), projectId, name: 'checkout.cancel'},
      })
    ).rejects.toThrow(ZeroForbidden)
  })

  test('setting a translation twice updates it instead of creating a duplicate', async () => {
    const keyId = randomUUID()
    await runMutator(admin, {name: 'translationKeys.create', args: {id: keyId, projectId, name: 'home.title'}})

    await runMutator(translator, {
      name: 'translations.set',
      args: {id: randomUUID(), keyId, languageId: spanishId, value: 'Hola'},
    })
    await runMutator(translator, {
      name: 'translations.set',
      args: {
        id: randomUUID(),
        keyId,
        languageId: spanishId,
        value: 'Hola!',
      },
    })

    const rows = await spanishRowsOf(keyId)
    expect(rows.map(row => row.value)).toEqual(['Hola!'])
  })

  test('an empty value marks the translation untranslated again', async () => {
    const keyId = randomUUID()
    await runMutator(admin, {
      name: 'translationKeys.create',
      args: {
        id: keyId,
        projectId,
        name: 'home.subtitle',
        translations: [{id: randomUUID(), languageId: spanishId, value: 'Bienvenido'}],
      },
    })

    await runMutator(translator, {
      name: 'translations.set',
      args: {id: randomUUID(), keyId, languageId: spanishId, value: ''},
    })

    const rows = await spanishRowsOf(keyId)
    expect(rows.map(row => row.value)).toEqual([null])
  })

  test('keys and languages get an untranslated row for every pair', async () => {
    const keyId = randomUUID()
    const languageId = randomUUID()
    await runMutator(admin, {
      name: 'translationKeys.create',
      args: {
        id: keyId,
        projectId,
        name: 'settings.title',
        translations: [{id: randomUUID(), languageId: baseLanguageId, value: 'Settings'}],
      },
    })

    await runMutator(admin, {name: 'languages.create', args: {id: languageId, projectId, code: 'de', name: 'German'}})

    const rows = await db.select().from(t.translation).where(eq(t.translation.keyId, keyId))
    expect(Object.fromEntries(rows.map(row => [row.languageId, row.value]))).toEqual({
      [baseLanguageId]: 'Settings',
      [spanishId]: null,
      [languageId]: null,
    })
  })

  test('the project counts only translated rows', async () => {
    const keyId = randomUUID()
    const translationCount = async () => {
      const [project] = await db.select().from(t.project).where(eq(t.project.id, projectId))
      return project!.translationCount
    }
    await runMutator(admin, {name: 'translationKeys.create', args: {id: keyId, projectId, name: 'profile.title'}})
    const before = await translationCount()

    const setValue = (value: string) =>
      runMutator(admin, {
        name: 'translations.set',
        args: {id: randomUUID(), keyId, languageId: baseLanguageId, value},
      })

    await setValue('Profile')
    expect(await translationCount()).toBe(before + 1)
    await setValue('Your profile')
    expect(await translationCount()).toBe(before + 1)
    await setValue('')
    expect(await translationCount()).toBe(before)
  })

  test('the queue lists untranslated rows with their key and source text', async () => {
    const keyId = randomUUID()
    const frenchId = randomUUID()
    await runMutator(admin, {name: 'languages.create', args: {id: frenchId, projectId, code: 'fr', name: 'French'}})
    await runMutator(admin, {
      name: 'translationKeys.create',
      args: {
        id: keyId,
        projectId,
        name: 'queue.title',
        translations: [{id: randomUUID(), languageId: baseLanguageId, value: 'Queue'}],
      },
    })
    const rows = (await runQuery(translator, {
      name: 'translationQueries.listUntranslated',
      args: {projectId, languageIds: [frenchId], baseLanguageId, limit: 200},
    })) as {languageId: string; key: {id: string; translations: {value: string | null}[]}}[]

    const row = rows.find(item => item.key.id === keyId)
    expect(row?.languageId).toBe(frenchId)
    expect(row?.key.translations.map(translation => translation.value)).toEqual(['Queue'])
  })

  test('the queue indicator only counts languages the user may translate', async () => {
    const languageId = randomUUID()
    await runMutator(admin, {name: 'languages.create', args: {id: languageId, projectId, code: 'it', name: 'Italian'}})
    await runMutator(admin, {
      name: 'translationKeys.create',
      args: {id: randomUUID(), projectId, name: 'indicator.key'},
    })
    const hasQueueItems = async (ctx: UserAuthContext) =>
      Boolean(await runQuery(ctx, {name: 'translationQueries.firstTranslatable'}))

    expect(await hasQueueItems(admin)).toBe(true)
    const translatorWithoutLanguages = await createWorkspaceUser('member')
    await addProjectMember(translatorWithoutLanguages, {role: 'translator', languageIds: []})
    expect(await hasQueueItems(translatorWithoutLanguages)).toBe(false)
    expect(await hasQueueItems(outsider)).toBe(false)

    const italianTranslator = await createWorkspaceUser('member')
    await addProjectMember(italianTranslator, {role: 'translator', languageIds: [languageId]})
    expect(await hasQueueItems(italianTranslator)).toBe(true)
  })

  test('only project members and workspace admins see the project', async () => {
    const visibleTo = async (ctx: UserAuthContext) => {
      const projects = (await runQuery(ctx, {name: 'projectQueries.listProjects'})) as {id: string}[]
      return projects.some(project => project.id === projectId)
    }

    expect(await visibleTo(admin)).toBe(true)
    expect(await visibleTo(translator)).toBe(true)
    expect(await visibleTo(outsider)).toBe(false)
  })

  test('deleting a namespace moves its keys to the default namespace', async () => {
    const namespaceId = randomUUID()
    const keyId = randomUUID()
    await runMutator(admin, {name: 'namespaces.create', args: {id: namespaceId, projectId, name: 'checkout'}})
    await runMutator(admin, {name: 'translationKeys.create', args: {id: keyId, projectId, namespaceId, name: 'pay'}})

    await runMutator(admin, {name: 'namespaces.delete', args: {id: namespaceId}})

    const [key] = await db.select().from(t.translationKey).where(eq(t.translationKey.id, keyId))
    expect(key?.namespaceId).toBeNull()
  })

  test('the last maintainer cannot be removed', async () => {
    const [membership] = await db
      .select()
      .from(t.projectMember)
      .where(and(eq(t.projectMember.projectId, projectId), eq(t.projectMember.role, 'maintainer')))

    await expect(runMutator(admin, {name: 'projectMembers.remove', args: {id: membership!.id}})).rejects.toThrow(
      'A project needs at least one maintainer.'
    )
  })

  function spanishRowsOf(keyId: string) {
    return db
      .select()
      .from(t.translation)
      .where(and(eq(t.translation.keyId, keyId), eq(t.translation.languageId, spanishId)))
  }

  async function createWorkspaceUser(role: UserAuthContext['organization']['role']): Promise<UserAuthContext> {
    const user: TestUser = await createTestUser()
    await db.insert(t.member).values({organizationId, userId: user.id, role})

    return {
      role: 'user',
      user: {id: user.id, email: user.email, name: user.email, username: user.email},
      organization: {id: organizationId, slug: `acme-${organizationId}`, role},
    }
  }

  async function addProjectMember(
    ctx: UserAuthContext,
    {role, languageIds}: {role: ProjectRole; languageIds: string[]}
  ) {
    const languageAssignments = languageIds.map(languageId => ({id: randomUUID(), languageId}))
    await runMutator(admin, {
      name: 'projectMembers.add',
      args: {id: randomUUID(), projectId, userId: ctx.user.id, role, languageAssignments},
    })
  }
})
