import {describe, expect, test} from 'vitest'

import {planFileChanges} from './publish-to-target'

describe('planFileChanges', () => {
  test('writes every file on the first publish', () => {
    const changes = planFileChanges({}, new Map([['en.json', '{}']]))

    expect(changes.writes).toEqual(['en.json'])
    expect(changes.deletes).toEqual([])
    expect(Object.keys(changes.publishedFiles)).toEqual(['en.json'])
  })

  test('skips unchanged files and deletes files that are no longer generated', () => {
    const previous = planFileChanges(
      {},
      new Map([
        ['en.json', '{"a":"A"}'],
        ['de.json', '{"a":"A"}'],
        ['old/en.json', '{}'],
      ])
    ).publishedFiles

    const changes = planFileChanges(
      previous,
      new Map([
        ['en.json', '{"a":"A"}'],
        ['de.json', '{"a":"B"}'],
      ])
    )

    expect(changes.writes).toEqual(['de.json'])
    expect(changes.deletes).toEqual(['old/en.json'])
  })
})
