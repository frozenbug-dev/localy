import {createFormHook} from '@tanstack/react-form'

import {CheckboxField} from './checkbox-field'
import {fieldContext, formContext} from './form-context'
import {FormError} from './form-error'
import {IconColorField} from './icon-color-field'
import {LocaleField} from './locale-field'
import {SelectField} from './select-field'
import {SlugField} from './slug-field'
import {SubmitButton} from './submit'
import {SwatchField} from './swatch-field'
import {TextField} from './text-field'
import {TextareaField} from './textarea-field'

const {useAppForm, withForm, withFieldGroup} = createFormHook({
  fieldComponents: {
    CheckboxField,
    IconColorField,
    LocaleField,
    TextField,
    TextareaField,
    SelectField,
    SlugField,
    SwatchField,
  },
  formComponents: {
    SubmitButton,
    FormError,
  },
  fieldContext,
  formContext,
})

export {useAppForm, withFieldGroup, withForm}

export type UseAppFormReturn = ReturnType<typeof useAppForm>

export {useFieldContext, useFormContext, useFormErrors} from './form-context'

export {CheckboxField} from './checkbox-field'
export {FormError} from './form-error'
export {IconColorField} from './icon-color-field'
export {LocaleField} from './locale-field'
export {SelectField, type SelectFieldOption} from './select-field'
export {SlugField} from './slug-field'
export {SubmitButton} from './submit'
export {SwatchField, type SwatchOption} from './swatch-field'
export {TextField} from './text-field'
export {TextareaField} from './textarea-field'
export {FieldError} from './field-error'
