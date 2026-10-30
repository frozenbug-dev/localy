import {defineMutators} from '@rocicorp/zero'

import {assets} from './mutators/asset.mutators'
import {languages} from './mutators/language.mutators'
import {namespaces} from './mutators/namespace.mutators'
import {projectMembers} from './mutators/project-member.mutators'
import {projects} from './mutators/project.mutators'
import {KeyName, translationKeys} from './mutators/translation-key.mutators'
import {translations} from './mutators/translation.mutators'

export const mutators = defineMutators({
  assets,
  projects,
  languages,
  namespaces,
  translationKeys,
  translations,
  projectMembers,
})

export {KeyName}
