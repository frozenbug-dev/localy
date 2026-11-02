import {useId} from 'react'
import {uuidv7} from 'uuidv7'

import {useFieldContext} from '#/components/form'
import {Field, FieldDescription, FieldError, FieldLabel} from '#/components/ui/field'
import {Select, SelectItem, SelectSearchContent, SelectTrigger, SelectValue} from '#/components/ui/select'
import {pluralize} from '#/lib/utils'

import {useCurrentProject} from '../projects/current-project'

interface LanguagesFieldProps {
  label: string
  helpText?: string
}

/** Multi-select of the current project's non-base languages (the base is the source, not translated); the field value holds language ids. */
export function LanguagesField({label, helpText}: LanguagesFieldProps) {
  const id = useId()
  const field = useFieldContext<string[]>()
  const {project} = useCurrentProject()
  const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
  const assignableLanguages = project.languages.filter(language => !language.isBase)
  const selectedLanguages = assignableLanguages.filter(language => field.state.value.includes(language.id))

  return (
    <Field data-invalid={isInvalid}>
      <FieldLabel id={`${id}-label`}>{label}</FieldLabel>
      <Select
        aria-labelledby={`${id}-label`}
        selectionMode="multiple"
        value={field.state.value}
        onChange={languageIds => field.handleChange(languageIds.map(String))}
        onBlur={() => field.handleBlur()}
        isInvalid={isInvalid}
        className="w-full"
      >
        <SelectTrigger>
          <SelectValue>
            {() =>
              selectedLanguages.length === 1
                ? selectedLanguages[0]!.name
                : selectedLanguages.length > 1
                  ? pluralize(selectedLanguages.length, 'language')
                  : 'No languages'
            }
          </SelectValue>
        </SelectTrigger>
        <SelectSearchContent className="min-w-56" searchPlaceholder="Search languages…">
          {assignableLanguages.map(language => (
            <SelectItem key={language.id} id={language.id} textValue={`${language.name} ${language.code}`}>
              {language.name}
              <span className="text-muted-foreground ml-auto self-center font-mono text-xs">{language.code}</span>
            </SelectItem>
          ))}
        </SelectSearchContent>
      </Select>
      {helpText && <FieldDescription>{helpText}</FieldDescription>}
      {isInvalid && <FieldError errors={field.state.meta.errors} />}
    </Field>
  )
}

/** One assignment row per selected language, with the client-generated ids the mutators expect. */
export function toLanguageAssignments(languageIds: string[]) {
  return languageIds.map(languageId => ({id: uuidv7(), languageId}))
}
