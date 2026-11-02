import {defineMutators} from '@rocicorp/zero'

import {comments} from './mutators/comment.mutators'
import {languages} from './mutators/language.mutators'
import {namespaces} from './mutators/namespace.mutators'
import {projectMembers} from './mutators/project-member.mutators'
import {projects} from './mutators/project.mutators'
import {publishTargets} from './mutators/publish-target.mutators'
import {KeyName, translationKeys} from './mutators/translation-key.mutators'
import {translations} from './mutators/translation.mutators'

export const mutators = defineMutators({
  projects,
  languages,
  namespaces,
  translationKeys,
  translations,
  projectMembers,
  publishTargets,
  comments,
})

export {KeyName}
