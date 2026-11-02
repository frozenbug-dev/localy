import type {Meta, StoryObj} from '@storybook/tanstack-react'
import * as React from 'react'

import {IcuEditor} from './icu-editor'
import {IcuMessage} from './icu-message'

const meta = {
  title: 'Blocks/IcuEditor',
  component: IcuEditor,
  parameters: {
    layout: 'centered',
  },
  args: {
    'aria-label': 'Translation',
    defaultValue: 'Hello {name}!',
    className: 'w-96 rounded-lg border px-3 py-2 text-sm/5',
  },
  render: args => <EditorWithPreview {...args} />,
} satisfies Meta<typeof IcuEditor>

export default meta
type Story = StoryObj<typeof meta>

function EditorWithPreview(props: React.ComponentProps<typeof IcuEditor>) {
  const [value, setValue] = React.useState(props.defaultValue)
  return (
    <div className="flex w-96 flex-col gap-3">
      <IcuEditor {...props} onChange={setValue} />
      <IcuMessage value={value} className="text-muted-foreground text-sm/5 break-words whitespace-pre-wrap" />
    </div>
  )
}

export const SimpleArgument: Story = {}

export const FormattedArgument: Story = {
  args: {defaultValue: 'Total: {price, number, ::currency/EUR} due {dueDate, date, short}'},
}

export const Plural: Story = {
  args: {defaultValue: '{count, plural, offset:1 =0 {No items} one {# item} other {# items}}'},
}

export const NestedSelect: Story = {
  args: {
    defaultValue:
      '{count, plural, one {{gender, select, male {He has} female {She has} other {They have}} # message} other {# messages}}',
  },
}

export const EscapesAndTags: Story = {
  args: {defaultValue: "Don't use '{braces}' literally, it''s <b>{name}</b>'s call"},
}

export const Malformed: Story = {
  args: {defaultValue: 'Hi {first name}, you have {count, plural, one {# item'},
}
