import {describe, expect, test} from 'vitest'
import * as z from 'zod'

import {errors} from '../../lib/errors/catalog'
import type {ProjectWithRelations} from '../../zero/schema'
import {ZeroForbidden} from '../../zero/util/errors'
import {agentFacingMessage, McpToolError} from './errors'
import {decodeCursor, encodeCursor, nextCursor} from './pagination'
import {presentKey} from './present'
import {pickWorkspace} from './workspace-context'

describe('pickWorkspace', () => {
  const acme = {slug: 'acme'}
  const globex = {slug: 'globex'}

  test('uses the only workspace when none is named', () => {
    expect(pickWorkspace([acme], undefined)).toBe(acme)
  })

  test('requires a name when the user has several', () => {
    expect(pickWorkspace([acme, globex], undefined)).toBeUndefined()
    expect(pickWorkspace([acme, globex], 'globex')).toBe(globex)
  })

  test("doesn't fall back for an unknown name", () => {
    expect(pickWorkspace([acme], 'initech')).toBeUndefined()
  })
})

describe('cursors', () => {
  test('round-trip the key position', () => {
    const position = {id: '01a1', name: 'home.title'}
    expect(decodeCursor(encodeCursor(position))).toEqual(position)
  })

  test('only continue after a full page', () => {
    const rows = [
      {id: '1', name: 'a'},
      {id: '2', name: 'b'},
    ]
    expect(decodeCursor(nextCursor(rows, 2)!)).toEqual({id: '2', name: 'b'})
    expect(nextCursor(rows, 3)).toBeNull()
  })

  test('reject tampered cursors with an actionable error', () => {
    expect(() => decodeCursor('not-a-cursor')).toThrow(McpToolError)
  })
})

describe('agentFacingMessage', () => {
  test('passes on errors the agent can act on', () => {
    expect(agentFacingMessage(new McpToolError('Language "it" isn\'t in the project.'))).toContain('"it"')
    expect(agentFacingMessage(new ZeroForbidden())).toMatch(/permissions/)
    expect(agentFacingMessage(errors.FORBIDDEN())).toBeTruthy()
    expect(agentFacingMessage(z.string().safeParse(1).error)).toMatch(/^Invalid input/)
  })

  test('hides unexpected failures', () => {
    expect(agentFacingMessage(new Error('connection refused'))).toBeNull()
  })
})

describe('presentKey', () => {
  const project = {
    languages: [
      {id: 'en', code: 'en', isBase: true},
      {id: 'de', code: 'de', isBase: false},
      {id: 'ro', code: 'ro', isBase: false},
      {id: 'fr', code: 'fr', isBase: false},
    ],
    namespaces: [],
  } as unknown as ProjectWithRelations

  test('lists translated, unreviewed languages, never the base language', () => {
    const key = presentKey(project, {
      name: 'home.title',
      namespaceId: null,
      description: null,
      translations: [
        {languageId: 'en', value: 'Welcome', isVerified: false},
        {languageId: 'de', value: 'Willkommen', isVerified: true},
        {languageId: 'ro', value: 'Bun venit', isVerified: false},
        {languageId: 'fr', value: null, isVerified: false},
      ],
    })

    expect(key.translations).toEqual({en: 'Welcome', de: 'Willkommen', ro: 'Bun venit'})
    expect(key.unverified).toEqual(['ro'])
  })
})
