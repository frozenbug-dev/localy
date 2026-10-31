import {forwardRef, useEffect, useId, useMemo, useState} from 'react'
import {useFilter} from 'react-aria-components'

import {LanguageFlag} from '#/components/blocks/language-flag'
import {Combobox, ComboboxContent, ComboboxInput, ComboboxItem} from '#/components/ui/combobox'
import {Field, FieldDescription, FieldError, FieldLabel} from '#/components/ui/field'
import {describeLocale, localeOptions, type LocaleOption} from '#/lib/locales'

import {useFieldContext} from './form-context'

interface LocaleFieldProps {
  label: string
  hideLabel?: boolean
  helpText?: string
  placeholder?: string
  /** Codes that can't be picked, e.g. the project's existing languages. */
  excludedCodes?: readonly string[]
  className?: string
}

/** Searchable single-select of locales (en, en-GB, pt-BR…) with flags; the field value is the locale code. */
export const LocaleField = forwardRef<HTMLInputElement, LocaleFieldProps>(function LocaleField(
  {label, hideLabel, helpText, placeholder = 'Search languages…', excludedCodes = [], className},
  ref
) {
  const id = useId()
  const field = useFieldContext<string>()
  const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
  const [inputValue, setInputValue] = useState(() => describeLocale(field.state.value)?.name ?? '')

  // Follow value changes made outside the input, e.g. the form resetting after a submit.
  useEffect(() => {
    setInputValue(describeLocale(field.state.value)?.name ?? '')
  }, [field.state.value])

  const items = useLocaleSearch(inputValue, field.state.value)

  return (
    <Field className={className} data-invalid={isInvalid}>
      <FieldLabel id={`${id}-label`} className={hideLabel ? 'sr-only' : undefined}>
        {label}
      </FieldLabel>
      <Combobox
        aria-labelledby={`${id}-label`}
        items={items}
        selectedKey={field.state.value || null}
        onSelectionChange={code => {
          const locale = code ? describeLocale(String(code)) : null
          field.handleChange(locale?.code ?? '')
          setInputValue(locale?.name ?? '')
        }}
        inputValue={inputValue}
        onInputChange={setInputValue}
        disabledKeys={excludedCodes}
        isInvalid={isInvalid}
        menuTrigger="focus"
        // Keep the popover open with the "no matches" hint instead of closing it.
        allowsEmptyCollection
      >
        <ComboboxInput
          ref={ref}
          name={field.name}
          placeholder={placeholder}
          onBlur={() => field.handleBlur()}
          prefix={field.state.value ? <LanguageFlag code={field.state.value} /> : undefined}
        />
        <ComboboxContent<LocaleOption> emptyLabel="No languages match. Type a code like de-AT.">
          {locale => (
            <ComboboxItem id={locale.code} textValue={locale.name}>
              <LanguageFlag code={locale.code} className="self-center" />
              {locale.name}
              <span className="text-muted-foreground ml-auto self-center font-mono text-xs">{locale.code}</span>
            </ComboboxItem>
          )}
        </ComboboxContent>
      </Combobox>
      {helpText && <FieldDescription>{helpText}</FieldDescription>}
      {isInvalid && <FieldError errors={field.state.meta.errors} />}
    </Field>
  )
})

/**
 * Locales matching the typed text by name or code. A valid code that isn't listed (e.g. `fr-CA` if
 * it were missing) is offered first, so any BCP-47 tag can be picked.
 */
function useLocaleSearch(inputValue: string, selectedCode: string) {
  const {contains} = useFilter({sensitivity: 'base'})

  return useMemo(() => {
    const query = inputValue.trim()
    // Showing the selected name in the input shouldn't filter the list down to that one locale.
    if (!query || query === describeLocale(selectedCode)?.name) return localeOptions

    const matches = localeOptions.filter(locale => contains(locale.name, query) || contains(locale.code, query))
    const typedLocale = describeLocale(query)
    const isUnlisted = typedLocale && !localeOptions.some(locale => locale.code === typedLocale.code)
    return isUnlisted ? [typedLocale, ...matches] : matches
  }, [contains, inputValue, selectedCode])
}
