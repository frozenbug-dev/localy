import {randomUUID} from 'node:crypto'
import {readFileSync} from 'node:fs'

import {mustGetMutator} from '@rocicorp/zero'
import {zeroDrizzle} from '@rocicorp/zero/server/adapters/drizzle'
import {and, eq} from 'drizzle-orm'
import {beforeAll, describe, expect, test} from 'vitest'

import {app} from '../../src/app'
import {db} from '../../src/db/client'
import * as t from '../../src/db/schema'
import type {ProjectRole} from '../../src/db/tables/project-roles'
import {TranslationImport} from '../../src/verticals/translation-import'
import {Zero} from '../../src/verticals/zero'
import {schema, type UserAuthContext} from '../../src/zero/schema'
import {createTestUser, type TestUser} from '../helpers/auth'

const zeroDatabase = zeroDrizzle(schema, db)

function runMutator(ctx: UserAuthContext, {name, args}: {name: string; args: Record<string, unknown>}) {
  const mutator = mustGetMutator(Zero.serverMutators, name)
  return zeroDatabase.transaction(tx => mutator.fn({tx, ctx, args}))
}

function upload(path: string, translations: Record<string, unknown>) {
  return {path, file: new File([JSON.stringify(translations)], path.split('/').at(-1)!)}
}

describe('importing translations', () => {
  const organizationId = randomUUID()
  const projectId = randomUUID()
  let admin: UserAuthContext
  let translator: UserAuthContext

  beforeAll(async () => {
    await db.insert(t.organization).values({id: organizationId, name: 'Acme', slug: `acme-${organizationId}`})
    admin = await createWorkspaceUser('owner')
    translator = await createWorkspaceUser('member')

    await runMutator(admin, {
      name: 'projects.create',
      args: {
        id: projectId,
        name: 'Web app',
        slug: 'web-app',
        creatorProjectMemberId: randomUUID(),
        baseLanguage: {id: randomUUID(), code: 'en', name: 'English'},
      },
    })
    await addProjectMember(translator, 'translator')
  })

  test('creates missing languages, namespaces and keys', async () => {
    const result = await TranslationImport.importTranslations(admin, {
      projectId,
      uploads: [
        upload('locales/en.json', {home: {title: 'Welcome'}, save: 'Save'}),
        upload('locales/de.json', {save: 'Speichern'}),
        upload('locales/checkout/en.json', {pay: 'Pay'}),
      ],
    })

    expect(result).toMatchObject({
      languagesCreated: 1,
      namespacesCreated: 1,
      keysCreated: 3,
      translationsCreated: 4,
      translationsUpdated: 0,
      errors: [],
    })

    const [german] = await db
      .select()
      .from(t.language)
      .where(and(eq(t.language.projectId, projectId), eq(t.language.code, 'de')))
    expect(german).toMatchObject({name: 'German', isBase: false})

    const keys = await db.select().from(t.translationKey).where(eq(t.translationKey.projectId, projectId))
    expect(keys.map(key => key.name).sort()).toEqual(['home.title', 'pay', 'save'])
  })

  test('overwrites existing translations and leaves identical ones alone', async () => {
    const result = await TranslationImport.importTranslations(admin, {
      projectId,
      uploads: [upload('en.json', {home: {title: 'Hello'}, save: 'Save'})],
    })

    expect(result).toMatchObject({
      keysCreated: 0,
      translationsCreated: 0,
      translationsUpdated: 1,
      translationsUnchanged: 1,
    })

    const [title] = await db
      .select({value: t.translation.value})
      .from(t.translation)
      .innerJoin(t.translationKey, eq(t.translation.keyId, t.translationKey.id))
      .where(and(eq(t.translationKey.projectId, projectId), eq(t.translationKey.name, 'home.title')))
    expect(title?.value).toBe('Hello')
  })

  test('only maintainers can import', async () => {
    await expect(
      TranslationImport.importTranslations(translator, {projectId, uploads: [upload('en.json', {save: 'Save'})]})
    ).rejects.toMatchObject({status: 403})
  })

  async function createWorkspaceUser(role: UserAuthContext['organization']['role']): Promise<UserAuthContext> {
    const user = await createTestUser()
    await db.insert(t.member).values({organizationId, userId: user.id, role})

    return {
      role: 'user',
      user: {id: user.id, email: user.email, name: user.email, username: user.email},
      organization: {id: organizationId, slug: `acme-${organizationId}`, role},
    }
  }

  async function addProjectMember(ctx: UserAuthContext, role: ProjectRole) {
    await runMutator(admin, {
      name: 'projectMembers.add',
      args: {id: randomUUID(), projectId, userId: ctx.user.id, role},
    })
  }
})

describe('POST /api/projects/{projectId}/translations/import', () => {
  const organizationId = randomUUID()
  const projectId = randomUUID()
  let owner: TestUser

  beforeAll(async () => {
    await db.insert(t.organization).values({id: organizationId, name: 'Acme', slug: `acme-${organizationId}`})
    owner = await createTestUser()
    await db.insert(t.member).values({organizationId, userId: owner.id, role: 'owner'})
    await db.update(t.session).set({activeOrganizationId: organizationId}).where(eq(t.session.userId, owner.id))

    await runMutator(
      {
        role: 'user',
        user: {id: owner.id, email: owner.email, name: owner.email, username: owner.email},
        organization: {id: organizationId, slug: `acme-${organizationId}`, role: 'owner'},
      },
      {
        name: 'projects.create',
        args: {
          id: projectId,
          name: 'Clinic app',
          slug: 'clinic-app',
          creatorProjectMemberId: randomUUID(),
          baseLanguage: {id: randomUUID(), code: 'en', name: 'English'},
        },
      }
    )
  })

  test('imports a Tolgee export uploaded as a single zip', async () => {
    const archive = readFileSync(new URL('../fixtures/import-sample.zip', import.meta.url))
    const body = new FormData()
    body.append('files', new File([archive], 'import-sample.zip'))
    body.append('paths', 'import-sample.zip')

    const response = await app.request(`/api/projects/${projectId}/translations/import`, {
      method: 'POST',
      headers: owner.headers,
      body,
    })

    expect(response.status).toBe(200)
    expect(await response.json()).toMatchObject({
      languagesCreated: 3,
      namespacesCreated: 28,
      keysCreated: 2668,
      translationsCreated: 10_669,
      errors: [],
    })
  })
})
