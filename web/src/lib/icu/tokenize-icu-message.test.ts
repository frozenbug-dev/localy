import {describe, expect, test} from 'vitest'

import {tokenizeIcuMessage, type IcuTokenKind} from './tokenize-icu-message'

/** Tokens as `[kind, text]` pairs, without whitespace-only text, so expectations read like the message. */
function describeTokens(message: string): [IcuTokenKind, string][] {
  return tokenizeIcuMessage(message)
    .map(token => [token.kind, message.slice(token.from, token.to)] as [IcuTokenKind, string])
    .filter(([kind, text]) => kind !== 'text' || text.trim() !== '')
}

describe('tokenizeIcuMessage', () => {
  test('covers the whole message without gaps', () => {
    const message = "Hi {name}, you have {count, plural, =0 {no '{items}'} other {# <b>items</b>}}"
    const tokens = tokenizeIcuMessage(message)
    tokens.forEach((token, index) => expect(token.from).toBe(tokens[index - 1]?.to ?? 0))
    expect(tokens.at(-1)?.to).toBe(message.length)
  })

  test('plain text is a single token', () => {
    expect(describeTokens('Hello world')).toEqual([['text', 'Hello world']])
  })

  test('simple argument', () => {
    expect(describeTokens('Hi {name}!')).toEqual([
      ['text', 'Hi '],
      ['punctuation', '{'],
      ['argument', 'name'],
      ['punctuation', '}'],
      ['text', '!'],
    ])
  })

  test('typed argument with style', () => {
    expect(describeTokens('{price, number, ::currency/EUR}')).toEqual([
      ['punctuation', '{'],
      ['argument', 'price'],
      ['punctuation', ','],
      ['argumentType', 'number'],
      ['punctuation', ','],
      ['argumentStyle', '::currency/EUR'],
      ['punctuation', '}'],
    ])
  })

  test('plural with offset, exact selectors and pound', () => {
    expect(describeTokens('{count, plural, offset:1 =0 {none} other {# left}}')).toEqual([
      ['punctuation', '{'],
      ['argument', 'count'],
      ['punctuation', ','],
      ['argumentType', 'plural'],
      ['punctuation', ','],
      ['selector', 'offset:1'],
      ['selector', '=0'],
      ['punctuation', '{'],
      ['optionText', 'none'],
      ['punctuation', '}'],
      ['selector', 'other'],
      ['punctuation', '{'],
      ['pound', '#'],
      ['optionText', ' left'],
      ['punctuation', '}'],
      ['punctuation', '}'],
    ])
  })

  test('pound is plain text outside plurals and inside nested selects', () => {
    expect(describeTokens('#1')).toEqual([['text', '#1']])
    const nested = describeTokens('{n, plural, other {{g, select, other {#}}}}')
    expect(nested).toContainEqual(['optionText', '#'])
    expect(nested).not.toContainEqual(['pound', '#'])
  })

  test('select nested in a plural option', () => {
    const tokens = describeTokens('{n, plural, one {{gender, select, male {He} other {They}}} other {#}}')
    expect(tokens).toContainEqual(['argumentType', 'select'])
    expect(tokens).toContainEqual(['selector', 'male'])
    expect(tokens).toContainEqual(['pound', '#'])
    expect(tokens.filter(([kind]) => kind === 'error')).toEqual([])
  })

  test('literal text inside options is distinct from top-level text', () => {
    expect(describeTokens('Add {value, plural, one {{value} user} other {{value} users}} now')).toEqual([
      ['text', 'Add '],
      ['punctuation', '{'],
      ['argument', 'value'],
      ['punctuation', ','],
      ['argumentType', 'plural'],
      ['punctuation', ','],
      ['selector', 'one'],
      ['punctuation', '{'],
      ['punctuation', '{'],
      ['argument', 'value'],
      ['punctuation', '}'],
      ['optionText', ' user'],
      ['punctuation', '}'],
      ['selector', 'other'],
      ['punctuation', '{'],
      ['punctuation', '{'],
      ['argument', 'value'],
      ['punctuation', '}'],
      ['optionText', ' users'],
      ['punctuation', '}'],
      ['punctuation', '}'],
      ['text', ' now'],
    ])
  })

  test('apostrophe escapes', () => {
    expect(describeTokens("It''s")).toEqual([
      ['text', 'It'],
      ['escape', "''"],
      ['text', 's'],
    ])
    expect(describeTokens("Use '{literal}' braces")).toEqual([
      ['text', 'Use '],
      ['escape', "'{literal}'"],
      ['text', ' braces'],
    ])
    expect(describeTokens("don't")).toEqual([['text', "don't"]])
  })

  test('tags', () => {
    expect(describeTokens('<b>Bold</b> and <br/> but a < b')).toEqual([
      ['tag', '<b>'],
      ['text', 'Bold'],
      ['tag', '</b>'],
      ['text', ' and '],
      ['tag', '<br/>'],
      ['text', ' but a < b'],
    ])
  })

  test('half-typed messages are tokenized and the open brace is flagged', () => {
    expect(describeTokens('{count, plu')).toEqual([
      ['error', '{'],
      ['argument', 'count'],
      ['punctuation', ','],
      ['argumentType', 'plu'],
    ])
    expect(describeTokens('{n, plural, one {item')).toContainEqual(['error', '{'])
  })

  test('stray closing brace is an error', () => {
    expect(describeTokens('a } b')).toEqual([
      ['text', 'a '],
      ['error', '}'],
      ['text', ' b'],
    ])
  })

  test('invalid argument names are flagged', () => {
    expect(describeTokens('{first name}')).toEqual([
      ['punctuation', '{'],
      ['argument', 'first'],
      ['error', 'name'],
      ['punctuation', '}'],
    ])
  })
})
