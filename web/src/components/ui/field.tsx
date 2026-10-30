import {useMemo} from 'react'
import {tv, type VariantProps} from 'tailwind-variants'

import {Label} from '#/components/ui/label.tsx'
import {Separator} from '#/components/ui/separator.tsx'

const field = tv({
  slots: {
    fieldSet: 'flex flex-col gap-4 has-[>[data-slot=checkbox-group]]:gap-3 has-[>[data-slot=radio-group]]:gap-3',
    fieldLegend: 'mb-2 font-medium',
    fieldGroup:
      'group/field-group @container/field-group flex w-full flex-col gap-4 data-[slot=checkbox-group]:gap-3 *:data-[slot=field-group]:gap-4',
    field: 'group/field flex w-full gap-0.5 data-[invalid=true]:text-destructive',
    fieldContent: 'group/field-content flex flex-1 flex-col gap-0.5 leading-snug',
    fieldLabel: [
      'group/field-label peer/field-label flex flex-row w-fit items-start gap-1',
      'leading-snug text-sm text-foreground/60 font-normal',
      'group-data-[disabled=true]/field:opacity-50',
      'has-data-checked:bg-primary/5 dark:has-data-checked:bg-primary/10',
      'has-[>[data-slot=field]]:rounded-md has-[>[data-slot=field]]:border',
      'has-[>[data-slot=field]]:w-full has-[>[data-slot=field]]:flex-col',
      '*:data-[slot=field]:p-2',
    ],
    fieldTitle: 'flex w-fit items-center gap-2 text-xs/relaxed font-medium group-data-[disabled=true]/field:opacity-50',
    fieldDescription: [
      'text-left',
      'text-xs/relaxed leading-normal font-normal',
      'text-muted-foreground',
      'group-has-data-horizontal/field:text-balance',
      '[[data-variant=legend]+&]:-mt-1.5 last:mt-0 nth-last-2:-mt-1',
      '[&>a]:underline [&>a]:underline-offset-4 [&>a:hover]:text-primary',
    ],
    fieldSeparator: 'relative -my-2 h-5 text-xs/relaxed group-data-[variant=outline]/field-group:-mb-2',
    fieldError: 'text-xs/relaxed font-normal text-destructive',
  },
  variants: {
    orientation: {
      vertical: {
        field: 'flex-col *:w-full [&>.sr-only]:w-auto',
      },
      horizontal: {
        field: [
          'flex-row items-center',
          '*:data-[slot=field-label]:flex-1 *:data-[slot=field-content]:flex-2',
          'has-[>[data-slot=field-content]]:[&>[role=checkbox],[role=radio]]:mt-px',
        ],
      },
      responsive: {
        field: [
          'flex-col *:w-full',
          '@md/field-group:flex-row @md/field-group:items-center',
          '@md/field-group:*:w-auto',
          '@md/field-group:has-[>[data-slot=field-content]]:items-start',
          '@md/field-group:*:data-[slot=field-label]:flex-auto',
          '[&>.sr-only]:w-auto',
          '@md/field-group:has-[>[data-slot=field-content]]:[&>[role=checkbox],[role=radio]]:mt-px',
        ],
      },
    },
    legendVariant: {
      legend: {
        fieldLegend: 'text-sm',
      },
      label: {
        fieldLegend: 'text-xs/relaxed',
      },
    },
  },
  defaultVariants: {
    orientation: 'vertical',
    legendVariant: 'legend',
  },
})

type FieldVariants = VariantProps<typeof field>

export function FieldSet({className, ...props}: React.ComponentProps<'fieldset'>) {
  const {fieldSet} = field()
  return <fieldset data-slot="field-set" className={fieldSet({className})} {...props} />
}

export function FieldLegend({
  className,
  variant = 'legend',
  ...props
}: React.ComponentProps<'legend'> & {variant?: FieldVariants['legendVariant']}) {
  const {fieldLegend} = field({legendVariant: variant})
  return <legend data-slot="field-legend" data-variant={variant} className={fieldLegend({className})} {...props} />
}

export function FieldGroup({className, ...props}: React.ComponentProps<'div'>) {
  const {fieldGroup} = field()
  return <div data-slot="field-group" className={fieldGroup({className})} {...props} />
}

export function Field({
  className,
  orientation = 'vertical',
  ...props
}: React.ComponentProps<'div'> & {orientation?: FieldVariants['orientation']}) {
  const {field: fieldSlot} = field({orientation})
  return (
    <div role="group" data-slot="field" data-orientation={orientation} className={fieldSlot({className})} {...props} />
  )
}

export function FieldContent({className, ...props}: React.ComponentProps<'div'>) {
  const {fieldContent} = field()
  return <div data-slot="field-content" className={fieldContent({className})} {...props} />
}

export function FieldLabel({className, ...props}: React.ComponentProps<typeof Label>) {
  const {fieldLabel} = field()
  return <Label data-slot="field-label" className={fieldLabel({className})} {...props} />
}

export function FieldTitle({className, ...props}: React.ComponentProps<'div'>) {
  const {fieldTitle} = field()
  return <div data-slot="field-label" className={fieldTitle({className})} {...props} />
}

export function FieldDescription({className, ...props}: React.ComponentProps<'p'>) {
  const {fieldDescription} = field()
  return <p data-slot="field-description" className={fieldDescription({className})} {...props} />
}

export function FieldSeparator({
  children,
  className,
  ...props
}: React.ComponentProps<'div'> & {
  children?: React.ReactNode
}) {
  const {fieldSeparator} = field()
  return (
    <div data-slot="field-separator" data-content={!!children} className={fieldSeparator({className})} {...props}>
      <Separator className="absolute inset-0 top-1/2" />
      {children && (
        <span
          className="relative mx-auto block w-fit bg-background px-2 text-muted-foreground"
          data-slot="field-separator-content"
        >
          {children}
        </span>
      )}
    </div>
  )
}

export function FieldError({
  className,
  children,
  errors,
  ...props
}: React.ComponentProps<'div'> & {
  errors?: Array<{message?: string} | undefined>
}) {
  const content = useMemo(() => {
    if (children) {
      return children
    }

    if (!errors?.length) {
      return null
    }

    const uniqueErrors = [...new Map(errors.map(error => [error?.message, error])).values()]

    if (uniqueErrors?.length == 1) {
      return uniqueErrors[0]?.message
    }

    return (
      <ul className="ml-4 flex list-disc flex-col gap-1">
        {uniqueErrors.map((error, index) => error?.message && <li key={index}>{error.message}</li>)}
      </ul>
    )
  }, [children, errors])

  if (!content) {
    return null
  }

  const {fieldError} = field()
  return (
    <div role="alert" data-slot="field-error" className={fieldError({className})} {...props}>
      {content}
    </div>
  )
}
