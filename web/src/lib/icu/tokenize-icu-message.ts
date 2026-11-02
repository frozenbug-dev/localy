export type IcuTokenKind =
  | 'text'
  | 'optionText'
  | 'punctuation'
  | 'argument'
  | 'argumentType'
  | 'argumentStyle'
  | 'selector'
  | 'pound'
  | 'escape'
  | 'tag'
  | 'error'

export interface IcuToken {
  from: number
  to: number
  kind: IcuTokenKind
}

/**
 * Splits an ICU MessageFormat string into highlightable tokens. Unlike a real parser it never throws: half-typed
 * messages (e.g. `{count, plu`) still produce tokens, and unbalanced braces are reported as `error` tokens, so
 * highlighting stays stable while someone is typing.
 */
export function tokenizeIcuMessage(message: string): IcuToken[] {
  const scanner = createScanner(message)
  while (!scanner.isAtEnd()) {
    scanMessageBody(scanner, {isInsidePlural: false, isInsideOption: false})
    if (scanner.peek() === '}') scanner.emit('error', 1)
  }
  return scanner.tokens
}

type Scanner = ReturnType<typeof createScanner>

interface MessageContext {
  /** `#` is only a placeholder directly inside a plural/selectordinal option, as in formatjs. */
  isInsidePlural: boolean
  /** Literal text inside a plural/select option is told apart from top-level text. */
  isInsideOption: boolean
}

const pluralArgumentTypes = new Set(['plural', 'selectordinal'])
const optionArgumentTypes = new Set(['plural', 'selectordinal', 'select'])
const tagPattern = /<\/?[a-zA-Z][\w-]*\s*\/?>/y

/** Scans literal text and nested arguments until the end of input or a `}` closing the enclosing argument. */
function scanMessageBody(scanner: Scanner, context: MessageContext) {
  while (!scanner.isAtEnd() && scanner.peek() !== '}') {
    const character = scanner.peek()
    if (character === '{') scanArgument(scanner)
    else if (character === '#' && context.isInsidePlural) scanner.emit('pound', 1)
    else if (character === "'") scanApostrophe(scanner, context)
    else if (character === '<' && scanner.matches(tagPattern)) scanner.emitMatch('tag', tagPattern)
    else scanner.emit(textKind(context), 1)
  }
}

/** `{name}`, `{name, type}`, `{name, type, style}` or `{name, plural|select|selectordinal, options}`. */
function scanArgument(scanner: Scanner) {
  const openingBrace = scanner.emit('punctuation', 1)
  scanner.skipWhitespace()
  scanner.emitUntil('argument', isArgumentDelimiter)
  scanner.skipWhitespace()

  if (scanner.peek() === ',') {
    scanner.emit('punctuation', 1)
    scanner.skipWhitespace()
    const argumentType = scanner.emitUntil('argumentType', isArgumentDelimiter)
    scanner.skipWhitespace()

    if (scanner.peek() === ',') {
      scanner.emit('punctuation', 1)
      scanner.skipWhitespace()
      if (optionArgumentTypes.has(argumentType)) scanOptions(scanner, pluralArgumentTypes.has(argumentType))
      else scanner.emitUntil('argumentStyle', character => character === '}')
    }
  }

  closeArgument(scanner, openingBrace)
}

/** Plural/select options: `offset:1 =0 {...} one {...} other {...}`. */
function scanOptions(scanner: Scanner, isPlural: boolean) {
  while (!scanner.isAtEnd() && scanner.peek() !== '}') {
    if (scanner.peek() !== '{') scanner.emitUntil('selector', isSelectorDelimiter)
    scanner.skipWhitespace()
    if (scanner.peek() === '{') scanOptionBody(scanner, isPlural)
    scanner.skipWhitespace()
  }
}

function scanOptionBody(scanner: Scanner, isPlural: boolean) {
  const openingBrace = scanner.emit('punctuation', 1)
  scanMessageBody(scanner, {isInsidePlural: isPlural, isInsideOption: true})
  if (scanner.peek() === '}') scanner.emit('punctuation', 1)
  else scanner.markAsError(openingBrace)
}

/** Anything unexpected before the closing brace (e.g. `{first name}`) is flagged instead of guessed at. */
function closeArgument(scanner: Scanner, openingBrace: number) {
  if (!scanner.isAtEnd() && scanner.peek() !== '}') scanner.emitUntil('error', character => character === '}')
  if (scanner.peek() === '}') scanner.emit('punctuation', 1)
  else scanner.markAsError(openingBrace)
}

/**
 * ICU apostrophe rules: `''` is always a literal apostrophe; a single `'` starts a quoted literal only when it
 * precedes a syntax character, otherwise it is plain text (so "don't" needs no escaping).
 */
function scanApostrophe(scanner: Scanner, context: MessageContext) {
  const nextCharacter = scanner.peek(1)
  if (nextCharacter === "'") {
    scanner.emit('escape', 2)
    return
  }

  const startsQuote = '{}<>'.includes(nextCharacter) || (nextCharacter === '#' && context.isInsidePlural)
  if (!startsQuote || nextCharacter === '') {
    scanner.emit(textKind(context), 1)
    return
  }

  scanner.emit('escape', 2)
  while (!scanner.isAtEnd()) {
    if (scanner.peek() !== "'") scanner.emit('escape', 1)
    else if (scanner.peek(1) === "'") scanner.emit('escape', 2)
    else {
      scanner.emit('escape', 1)
      return
    }
  }
}

function textKind(context: MessageContext): IcuTokenKind {
  return context.isInsideOption ? 'optionText' : 'text'
}

function isArgumentDelimiter(character: string) {
  return isWhitespace(character) || ',{}'.includes(character)
}

function isSelectorDelimiter(character: string) {
  return isWhitespace(character) || '{}'.includes(character)
}

function isWhitespace(character: string) {
  return /\s/.test(character)
}

function createScanner(message: string) {
  const tokens: IcuToken[] = []
  let position = 0

  /** Adds a token and returns its index. Consecutive tokens of the same kind are merged into one. */
  function emit(kind: IcuTokenKind, length: number) {
    const to = Math.min(position + length, message.length)
    const previous = tokens.at(-1)
    if (previous?.kind === kind && previous.to === position && kind !== 'punctuation') {
      previous.to = to
    } else {
      tokens.push({from: position, to, kind})
    }
    position = to
    return tokens.length - 1
  }

  /** Emits characters until `isDelimiter` matches, returning the emitted text. */
  function emitUntil(kind: IcuTokenKind, isDelimiter: (character: string) => boolean) {
    const start = position
    let end = position
    while (end < message.length && !isDelimiter(message[end])) end++
    if (end > start) emit(kind, end - start)
    return message.slice(start, end)
  }

  function matchLength(pattern: RegExp) {
    pattern.lastIndex = position
    return pattern.exec(message)?.[0].length ?? 0
  }

  return {
    tokens,
    emit,
    emitUntil,
    peek: (offset = 0) => message[position + offset] ?? '',
    isAtEnd: () => position >= message.length,
    matches: (pattern: RegExp) => matchLength(pattern) > 0,
    emitMatch: (kind: IcuTokenKind, pattern: RegExp) => emit(kind, matchLength(pattern)),
    skipWhitespace: () => emitUntil('text', character => !isWhitespace(character)),
    markAsError: (tokenIndex: number) => {
      tokens[tokenIndex].kind = 'error'
    },
  }
}
