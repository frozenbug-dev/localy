# Creating Components

## Component Architecture: `ui/` vs `blocks/`

The `ui/` folder contains basic, atom-level reusable components (Button, Card, Input, Badge, Select, etc.). These are styled but have no business logic.

The `blocks/` folder contains larger, composed components built from `ui/` atoms. They receive semantic props and handle layout internally:

```tsx
// ui/card.tsx — generic building block
<Card size="sm">
  <Card.Header>
    <Card.Title>Title</Card.Title>
    <Card.Description>Description</Card.Description>
  </Card.Header>
  <Card.Content>...</Card.Content>
</Card>

// blocks/info-card.tsx — composed, semantic props
<InfoCard title="Account" description="Manage your account" icon={<UserIcon />}>
  <Button>Edit</Button>
</InfoCard>
```

When a component is non-semantic and reusable across many contexts, it belongs in `ui/`. When a component is larger and composes multiple primitives, it belongs in `blocks/`. Components with business logic (e.g. API calls) should live in separate feature-level folders inside `components/`.

## Styling with `tailwind-variants`

Use the `tv()` function from [`tailwind-variants`](https://www.tailwind-variants.org/docs/introduction) for all `ui/` components. Three patterns are used:

### Simple Variants

For single-element components like Badge:

```tsx
import {tv} from 'tailwind-variants'

const badgeVariants = tv({
  base: ['inline-flex h-6 w-fit shrink-0 items-center justify-center rounded-md px-2 text-xs font-medium'],
  variants: {
    variant: {
      default: 'bg-primary text-primary-foreground',
      outline: 'border border-border text-foreground',
    },
    rounded: {true: 'rounded-full', false: 'rounded-md'},
  },
  defaultVariants: {variant: 'default', rounded: false},
})

function Badge({className, variant, rounded, ...props}) {
  return <span className={badgeVariants({variant, rounded, className})} {...props} />
}
```

### Slots Pattern

For compound components (Card, Dialog, Item) that render multiple elements with coordinated styles:

```tsx
const card = tv({
  slots: {
    root: ['flex flex-col gap-4 overflow-hidden rounded-lg bg-card py-4'],
    header: ['grid auto-rows-min items-start gap-1 rounded-t-lg px-4'],
    title: ['font-heading text-base font-medium'],
    description: ['text-sm/relaxed text-muted-foreground'],
    content: ['px-4'],
    footer: ['px-4'],
  },
  variants: {
    size: {
      default: {},
      sm: {},
    },
  },
  compoundSlots: [
    {slots: ['root'], size: 'sm', class: ['gap-3 py-3']},
    {slots: ['header', 'content', 'footer'], size: 'sm', class: ['px-3']},
  ],
  defaultVariants: {size: 'default'},
})

function Card({size = 'default', className, ...props}) {
  const {root} = card({size})
  return <div className={root({className})} {...props} />
}
```

### Context-Based Size Propagation

For components where a parent's size should cascade to children without explicit props:

```tsx
const SelectContext = React.createContext<{size: 'sm' | 'default' | 'lg'}>({size: 'default'})

function Select({size = 'default', children, ...props}) {
  return (
    <SelectContext.Provider value={{size}}>
      <SelectPrimitive.Root {...props}>{children}</SelectPrimitive.Root>
    </SelectContext.Provider>
  )
}

function SelectTrigger({className, size: sizeProp, ...props}) {
  const context = React.useContext(SelectContext)
  const size = sizeProp ?? context.size
  const {trigger} = selectStyles({size})
  return <SelectPrimitive.Trigger className={trigger({className})} {...props} />
}
```

Always attach `.variants` as a static property on the component — Storybook uses it for the controls panel:

```tsx
Button.variants = buttonVariants
Card.variants = card
```

For one-off className merging without variants, use `cn` from `tailwind-variants`.

## Polymorphic Components with `useRender`

For generic, non-semantic components where the caller may need a different root element (e.g. an `<a>` instead of `<button>`, or a router `<Link>`), use the `render` prop pattern via `@base-ui/react/use-render`:

```tsx
import {mergeProps} from '@base-ui/react/merge-props'
import {useRender} from '@base-ui/react/use-render'

function Badge({
  className,
  variant = 'default',
  render,
  ...props
}: useRender.ComponentProps<'span'> & VariantProps<typeof badgeVariants>) {
  return useRender({
    defaultTagName: 'span',
    props: mergeProps<'span'>({className: badgeVariants({variant, className})}, props),
    render,
    state: {slot: 'badge', variant},
  })
}
```

The caller can now do:

```tsx
<Badge render={<Link to="/settings" />}>Settings</Badge>
<Badge render={<a href="/docs" />}>Docs</Badge>
```

Components that use this pattern: Badge, Item, BreadcrumbLink, SidebarMenuButton, SidebarMenuSubButton. See the [polymorphic components guide](https://www.sethi.io/blog/polymorphic-components-one-component-many-forms) for the principles.

## Animation & Interaction Styles

Always add subtle hover, active, and focus styles. Entry hover should be instant (`duration-0`), exit should have a short transition (~100-150ms). The UI should feel snappy but still neat:

```tsx
// In tailwind-variants or className
'hover:bg-accent transition-colors duration-0 hover:duration-150'
'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'
```

Use `motion/react` (Framer Motion) for animations that can't be done with CSS transitions alone (e.g. layout animations, AnimatePresence for enter/exit):

```tsx
import {AnimatePresence, motion} from 'motion/react'

;<AnimatePresence>
  {isLoading && (
    <motion.span initial={{opacity: 0}} animate={{opacity: 1}} exit={{opacity: 0}}>
      ...
    </motion.span>
  )}
</AnimatePresence>
```

## Storybook

Define Storybook stories next to the component file (e.g. `badge.stories.tsx` next to `badge.tsx`). Each story should document a single variant or state. Use `.play` for interaction tests when relevant.

Pattern-level documentation covering multiple components (dialogs, forms, tables) lives in `src/components/docs/` as standalone MDX pages. These appear in the `Docs` section at the top of the Storybook sidebar. Use `<Meta title="Docs/...">` to create new pattern docs.

```tsx
// badge.stories.tsx
import type {Meta, StoryObj} from '@storybook/react'
import {Badge} from './badge'

const meta: Meta<typeof Badge> = {
  title: 'UI/Badge',
  component: Badge,
}
export default meta

type Story = StoryObj<typeof Badge>

export const Default: Story = {args: {children: 'Badge', variant: 'default'}}
export const Outline: Story = {args: {children: 'Outline', variant: 'outline'}}
export const AsLink: Story = {args: {children: 'Link', render: <a href="#" />}}
```

## Form Components

The `form/` directory contains special components that integrate with [TanStack Form](https://tanstack.com/form/latest). Every form component must be registered in `form/index.ts`. See [General Frontend Guidance](./general-frontend-guidance.md#forms) for how to use the form hook.

### Creating a Form Field Component

Use `useFieldContext` to get TanStack Form's field state, wrap with `ui/Field` components for consistent layout:

```tsx
import {useFieldContext} from './index'
import {Field, FieldLabel, FieldContent, FieldDescription, FieldError} from '../ui/field'

export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(({label, description, ...props}, ref) => {
  const field = useFieldContext<string>()
  return (
    <Field>
      {label && <FieldLabel>{label}</FieldLabel>}
      <FieldContent>
        <Input
          ref={ref}
          value={field.state.value}
          onChange={e => field.handleChange(e.target.value)}
          onBlur={field.handleBlur}
          aria-invalid={field.state.meta.errors.length > 0}
          {...props}
        />
      </FieldContent>
      {description && <FieldDescription>{description}</FieldDescription>}
      <FieldError />
    </Field>
  )
})
```

### Registering the Component

Import it in `form/index.ts` and add to the registry:

```ts
// form/index.ts
import {TextField} from './text-field'

const {useAppForm, withForm, withFieldGroup} = createFormHook({
  fieldComponents: {TextField},
  formComponents: {SubmitButton, FormError},
  fieldContext,
  formContext,
})
```

This makes it available in any form built with `useAppForm`:

```tsx
const form = useAppForm({
  defaultValues: { name: '' },
  onSubmit: async ({value}) => { ... },
})

<form.Field field={formApi => formApi.values.name}>
  {field => <field.TextField label="Name" />}
</form.Field>
```
