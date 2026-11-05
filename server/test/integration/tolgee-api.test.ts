import {randomUUID} from 'node:crypto'

import {and, eq} from 'drizzle-orm'
import {beforeAll, describe, expect, test} from 'vitest'

import {app} from '../../src/app'
import {db} from '../../src/db/client'
import * as t from '../../src/db/schema'
import type {ProjectRole} from '../../src/db/tables/project-roles'
import {auth} from '../../src/lib/auth'
import {runMutation} from '../../src/verticals/zero/zero-access'
import type {UserAuthContext} from '../../src/zero/schema'
import {createTestUser} from '../helpers/auth'

const organizationId = randomUUID()
const projectId = randomUUID()
const englishId = randomUUID()
const germanId = randomUUID()

let owner: UserAuthContext
const apiKeys: Record<'owner' | 'maintainer' | 'translator' | 'viewer', string> = {
  owner: '',
  maintainer: '',
  translator: '',
  viewer: '',
}

beforeAll(async () => {
  await db.insert(t.organization).values({id: organizationId, name: 'Acme', slug: `acme-${organizationId}`})
  owner = await createWorkspaceUser('owner')

  await runMutation(owner, {
    mutator: mutators => mutators.projects.create,
    args: {
      id: projectId,
      name: 'Web app',
      slug: 'web-app',
      creatorProjectMemberId: randomUUID(),
      baseLanguage: {id: englishId, code: 'en', name: 'English'},
    },
  })
  await runMutation(owner, {
    mutator: mutators => mutators.languages.create,
    args: {id: germanId, projectId, code: 'de', name: 'German'},
  })
  await runMutation(owner, {
    mutator: mutators => mutators.translationKeys.create,
    args: {
      id: randomUUID(),
      projectId,
      name: 'save',
      translations: [{id: randomUUID(), languageId: englishId, value: 'Save'}],
    },
  })

  apiKeys.owner = await createApiKey(owner)
  apiKeys.maintainer = await createApiKey(await createProjectMember('maintainer'))
  apiKeys.translator = await createApiKey(await createProjectMember('translator', [germanId]))
  apiKeys.viewer = await createApiKey(await createProjectMember('viewer'))
})

describe('creating API keys', () => {
  test('requires a project the owner can access', async () => {
    const outsider = await createWorkspaceUser('member')

    await expect(auth.api.createApiKey({body: {userId: outsider.user.id, name: 'No project'}})).rejects.toMatchObject({
      statusCode: 400,
    })
    await expect(
      auth.api.createApiKey({body: {userId: outsider.user.id, name: 'Not a member', metadata: {projectId}}})
    ).rejects.toMatchObject({statusCode: 403})
  })

  test('keeps the key bound to its project', async () => {
    const {id} = await auth.api.createApiKey({body: {userId: owner.user.id, name: 'Bound', metadata: {projectId}}})

    await expect(
      auth.api.updateApiKey({body: {userId: owner.user.id, keyId: id, metadata: {projectId: randomUUID()}}})
    ).rejects.toMatchObject({statusCode: 400})
  })
})

describe('authentication', () => {
  test('rejects unknown keys with the code the SDK understands', async () => {
    const response = await request('/api/tolgee/v2/projects/languages', {apiKey: 'lcl_unknown'})

    expect(response.status).toBe(401)
    expect(await response.json()).toMatchObject({code: 'invalid_project_api_key'})
  })

  test('rejects a project id that is not the key project', async () => {
    const response = await request(`/api/tolgee/v2/projects/${randomUUID()}/languages`, {apiKey: apiKeys.owner})

    expect(response.status).toBe(404)
    expect(await response.json()).toMatchObject({code: 'project_not_found'})
  })

  test('answers CORS preflights without a key', async () => {
    const response = await app.request('/api/tolgee/v2/projects/languages', {
      method: 'OPTIONS',
      headers: {
        Origin: 'https://customer.example',
        'Access-Control-Request-Method': 'GET',
        'Access-Control-Request-Headers': 'x-api-key',
      },
    })

    expect(response.status).toBe(204)
    expect(response.headers.get('Access-Control-Allow-Origin')).toBe('*')
  })
})

describe('GET /v2/api-keys/current-permissions', () => {
  test.each([
    {user: 'owner', scopes: ['translations.view', 'keys.view', 'translations.edit', 'keys.create']},
    {
      user: 'translator',
      scopes: ['translations.view', 'keys.view', 'translations.edit'],
      translateLanguageIds: [germanId],
    },
    {user: 'viewer', scopes: ['translations.view', 'keys.view']},
  ] as const)('maps the $user access to Tolgee scopes', async ({user, scopes, ...expected}) => {
    const translateLanguageIds = 'translateLanguageIds' in expected ? expected.translateLanguageIds : undefined
    const response = await request('/api/tolgee/v2/api-keys/current-permissions', {apiKey: apiKeys[user]})

    const permissions = await response.json()
    // Tolgee reads a missing list as "every language".
    expect(permissions.translateLanguageIds).toEqual(translateLanguageIds)
    expect(permissions).toMatchObject({
      projectId,
      scopes,
      suggestionsMode: 'DISABLED',
      project: {id: projectId, icuPlaceholders: true, baseLanguage: {id: englishId, tag: 'en', base: true}},
    })
  })
})

describe('reading translations', () => {
  test('lists the languages, base language first', async () => {
    const response = await request(`/api/tolgee/v2/projects/${projectId}/languages`, {apiKey: apiKeys.viewer})

    expect(await response.json()).toEqual({
      _embedded: {
        languages: [
          {id: englishId, tag: 'en', name: 'English', originalName: 'English', base: true},
          {id: germanId, tag: 'de', name: 'German', originalName: 'German', base: false},
        ],
      },
    })
  })

  test('exports the default namespace, with an entry for languages without translations', async () => {
    const response = await request('/api/tolgee/v2/projects/translations/en,de,fr', {apiKey: apiKeys.viewer})

    expect(await response.json()).toEqual({en: {save: 'Save'}, de: {}})
  })

  test('finds the key the editor opened', async () => {
    const response = await request(
      '/api/tolgee/v2/projects/translations?filterKeyName=save&filterNamespace=&languages=en',
      {
        apiKey: apiKeys.viewer,
      }
    )

    expect(await response.json()).toMatchObject({
      _embedded: {keys: [{keyName: 'save', translations: {en: {text: 'Save', state: 'TRANSLATED'}}}]},
      selectedLanguages: [{tag: 'en'}],
    })
  })

  test('returns no keys for a key that does not exist yet', async () => {
    const response = await request('/api/tolgee/v2/projects/translations?filterKeyName=missing', {
      apiKey: apiKeys.viewer,
    })

    expect(await response.json()).toMatchObject({_embedded: {keys: []}, selectedLanguages: [{tag: 'en'}, {tag: 'de'}]})
  })
})

describe('editing in context', () => {
  test('maintainers create keys, and the namespace when it is new', async () => {
    const response = await request('/api/tolgee/v2/projects/keys/create', {
      apiKey: apiKeys.maintainer,
      method: 'POST',
      body: {name: 'pay', namespace: 'checkout', translations: {en: 'Pay {amount}', de: ''}, tags: ['ignored']},
    })
    expect(response.status).toBe(201)

    const exported = await request('/api/tolgee/v2/projects/translations/en?ns=checkout', {apiKey: apiKeys.viewer})
    expect(await exported.json()).toEqual({en: {pay: 'Pay {amount}'}})
  })

  test('creating an existing key fails with key_exists', async () => {
    const response = await request('/api/tolgee/v2/projects/keys/create', {
      apiKey: apiKeys.maintainer,
      method: 'POST',
      body: {name: 'save', translations: {}},
    })

    expect(response.status).toBe(400)
    expect(await response.json()).toMatchObject({code: 'key_exists'})
  })

  test('translators cannot create keys', async () => {
    const response = await request('/api/tolgee/v2/projects/keys/create', {
      apiKey: apiKeys.translator,
      method: 'POST',
      body: {name: 'cancel', translations: {de: 'Abbrechen'}},
    })

    expect(response.status).toBe(403)
    expect(await response.json()).toMatchObject({code: 'operation_not_permitted'})
  })

  test('translators save their languages, and nothing when one language is not theirs', async () => {
    const keyId = await keyIdOf('save')

    const saved = await request(`/api/tolgee/v2/projects/keys/${keyId}/complex-update`, {
      apiKey: apiKeys.translator,
      method: 'PUT',
      body: {name: 'save', translations: {de: 'Speichern'}},
    })
    expect(saved.status).toBe(200)

    const refused = await request(`/api/tolgee/v2/projects/keys/${keyId}/complex-update`, {
      apiKey: apiKeys.translator,
      method: 'PUT',
      body: {name: 'save', translations: {de: 'Sichern', en: 'Store'}},
    })
    expect(refused.status).toBe(403)

    const exported = await request('/api/tolgee/v2/projects/translations/en,de', {apiKey: apiKeys.viewer})
    expect(await exported.json()).toEqual({en: {save: 'Save'}, de: {save: 'Speichern'}})
  })
})

describe('the editor link to the platform', () => {
  const linkTo = (search: string) =>
    app.request(`/api/tolgee/projects/${projectId}/translations/single?${search}`, {redirect: 'manual'})
  const translationsPage = `/acme-${organizationId}/projects/web-app/translations`

  test('redirects to the key on the translations page', async () => {
    const response = await linkTo('key=404')

    expect(response.status).toBe(302)
    const location = new URL(response.headers.get('Location')!, 'http://localhost')
    expect(location.pathname).toBe(translationsPage)
    expect(Object.fromEntries(location.searchParams)).toEqual({q: '"404"', ns: '"default"'})
  })

  test('drops a namespace the project does not have', async () => {
    const response = await linkTo('key=save&ns=missing')

    expect(response.headers.get('Location')).toBe(`${translationsPage}?q=%22save%22`)
  })

  test('answers 404 for an unknown project', async () => {
    const response = await app.request(`/api/tolgee/projects/${randomUUID()}/translations/single?key=save`)

    expect(response.status).toBe(404)
  })
})

async function request(path: string, {apiKey, method = 'GET', body}: {apiKey: string; method?: string; body?: object}) {
  return app.request(path, {
    method,
    headers: {'X-API-Key': apiKey, 'Content-Type': 'application/json'},
    body: body && JSON.stringify(body),
  })
}

async function keyIdOf(name: string) {
  const [key] = await db
    .select({id: t.translationKey.id})
    .from(t.translationKey)
    .where(and(eq(t.translationKey.projectId, projectId), eq(t.translationKey.name, name)))
  return key!.id
}

async function createApiKey(user: UserAuthContext) {
  const {key} = await auth.api.createApiKey({body: {userId: user.user.id, name: 'SDK', metadata: {projectId}}})
  return key
}

async function createProjectMember(role: ProjectRole, languageIds: string[] = []) {
  const member = await createWorkspaceUser('member')
  await runMutation(owner, {
    mutator: mutators => mutators.projectMembers.add,
    args: {
      id: randomUUID(),
      projectId,
      userId: member.user.id,
      role,
      languageAssignments: languageIds.map(languageId => ({id: randomUUID(), languageId})),
    },
  })
  return member
}

async function createWorkspaceUser(role: UserAuthContext['organization']['role']): Promise<UserAuthContext> {
  const user = await createTestUser()
  await db.insert(t.member).values({organizationId, userId: user.id, role})

  return {
    role: 'user',
    user: {id: user.id, email: user.email, name: user.email, username: user.email},
    organization: {id: organizationId, slug: `acme-${organizationId}`, role},
  }
}
