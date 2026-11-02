import {faker} from '@faker-js/faker'
import {defineCommand, runMain} from 'citty'
import {eq, sql} from 'drizzle-orm'

import {db} from '../client'
import * as t from '../schema'

/**
 * Fills a project with fake keys and translations of very different lengths, for testing the
 * translations grid (virtualization, dynamic row heights, search). Dev only.
 *
 *   pnpm db:seed:translations [--project <slug>] [--keys 2000] [--namespaces 6] [--min-languages 3] [--seed 42]
 */
const seedTranslations = defineCommand({
  meta: {name: 'seed-translations', description: 'Generate fake keys and translations in a project.'},
  args: {
    project: {type: 'string', description: 'Project slug. Defaults to a random project.'},
    keys: {type: 'string', default: '2000', description: 'Number of keys to create.'},
    namespaces: {type: 'string', default: '6', description: 'Namespaces to spread the keys over.'},
    'min-languages': {type: 'string', default: '3', description: 'Add languages until the project has this many.'},
    seed: {type: 'string', description: 'Faker seed, for reproducible output.'},
  },
  async run({args}) {
    if (args.seed) faker.seed(Number(args.seed))

    const project = await findProject(args.project)
    const languages = await ensureLanguages(project, Number(args['min-languages']))
    const namespaces = await ensureNamespaces(project, Number(args.namespaces))
    const keyCount = await insertKeysWithTranslations({project, languages, namespaces, keyCount: Number(args.keys)})

    console.log(
      `Seeded ${keyCount} keys into "${project.name}" (${project.slug}) across ${namespaces.length} namespaces and ${languages.length} languages.`
    )
    process.exit(0)
  },
})

const BATCH_SIZE = 500
const UNTRANSLATED_RATIO = 0.15
const EXTRA_LANGUAGES = [
  {code: 'de', name: 'German'},
  {code: 'fr', name: 'French'},
  {code: 'es', name: 'Spanish'},
  {code: 'ja', name: 'Japanese'},
  {code: 'pt-BR', name: 'Portuguese (Brazil)'},
]

type Project = typeof t.project.$inferSelect
type Language = typeof t.language.$inferSelect
type Namespace = typeof t.namespace.$inferSelect

async function findProject(slug: string | undefined): Promise<Project> {
  const projects = slug
    ? await db.select().from(t.project).where(eq(t.project.slug, slug))
    : await db.select().from(t.project)

  if (projects.length === 0) throw new Error(slug ? `No project with slug "${slug}".` : 'There are no projects yet.')
  return faker.helpers.arrayElement(projects)
}

async function ensureLanguages(project: Project, minimumCount: number): Promise<Language[]> {
  const existing = await db.select().from(t.language).where(eq(t.language.projectId, project.id))
  const existingCodes = new Set(existing.map(language => language.code))
  const missing = EXTRA_LANGUAGES.filter(language => !existingCodes.has(language.code)).slice(
    0,
    Math.max(0, minimumCount - existing.length)
  )
  if (missing.length === 0) return existing

  const added = await db
    .insert(t.language)
    .values(missing.map(language => ({...language, projectId: project.id, organizationId: project.organizationId})))
    .returning()
  return [...existing, ...added]
}

async function ensureNamespaces(project: Project, count: number): Promise<Namespace[]> {
  const names = faker.helpers.uniqueArray(() => faker.word.noun().toLowerCase(), count)
  await db
    .insert(t.namespace)
    .values(names.map(name => ({name, projectId: project.id, organizationId: project.organizationId})))
    .onConflictDoNothing()

  return db.select().from(t.namespace).where(eq(t.namespace.projectId, project.id))
}

interface KeyInsertInput {
  project: Project
  languages: Language[]
  namespaces: Namespace[]
  keyCount: number
}

async function insertKeysWithTranslations({project, languages, namespaces, keyCount}: KeyInsertInput) {
  const scope = {projectId: project.id, organizationId: project.organizationId}
  const keyNames = faker.helpers.uniqueArray(randomKeyName, keyCount)
  let inserted = 0

  for (let start = 0; start < keyNames.length; start += BATCH_SIZE) {
    const keys = await db
      .insert(t.translationKey)
      .values(
        keyNames.slice(start, start + BATCH_SIZE).map(name => ({
          ...scope,
          name,
          namespaceId: faker.datatype.boolean(0.8) ? faker.helpers.arrayElement(namespaces).id : null,
          description: faker.datatype.boolean(0.2) ? faker.lorem.sentence() : null,
        }))
      )
      .onConflictDoNothing()
      .returning()

    const translations = keys.flatMap(key =>
      languages
        .filter(language => language.isBase || !faker.datatype.boolean(UNTRANSLATED_RATIO))
        .map(language => ({...scope, keyId: key.id, languageId: language.id, value: randomTranslationText()}))
    )
    for (let translationStart = 0; translationStart < translations.length; translationStart += BATCH_SIZE) {
      // Triggers already created an untranslated row per key and language; this fills in the values.
      await db
        .insert(t.translation)
        .values(translations.slice(translationStart, translationStart + BATCH_SIZE))
        .onConflictDoUpdate({
          target: [t.translation.keyId, t.translation.languageId],
          set: {value: sql`excluded.value`},
        })
    }

    inserted += keys.length
    console.log(`  ${inserted}/${keyNames.length} keys`)
  }

  return inserted
}

/** Dotted, app-like key names such as `checkout.summary.total_label`. */
function randomKeyName() {
  const segments = faker.helpers.multiple(() => faker.word.noun().toLowerCase().replace(/\W+/g, '_'), {
    count: {min: 2, max: 4},
  })
  return segments.join('.')
}

/** Mostly short UI strings, with a long tail of sentences, paragraphs and multi-line copy. */
function randomTranslationText() {
  return faker.helpers.weightedArrayElement([
    {weight: 35, value: () => faker.word.words({count: {min: 1, max: 3}})},
    {weight: 25, value: () => faker.lorem.sentence()},
    {weight: 10, value: () => `${faker.lorem.sentence()} {count}`},
    {weight: 15, value: () => faker.lorem.sentences({min: 2, max: 4})},
    {weight: 10, value: () => faker.lorem.paragraphs({min: 1, max: 2}, '\n\n')},
    {weight: 5, value: () => faker.lorem.paragraphs({min: 4, max: 6}, '\n\n')},
  ])()
}

await runMain(seedTranslations)
