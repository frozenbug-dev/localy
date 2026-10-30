import type {Meta, StoryObj} from '@storybook/tanstack-react'

import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
  FieldTitle,
} from './field'
import {Input} from './input'
import {Textarea} from './textarea'

const meta = {
  title: 'UI/Field',
  component: Field,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  argTypes: {
    orientation: {
      control: 'select',
      options: ['vertical', 'horizontal', 'responsive'],
    },
  },
} satisfies Meta<typeof Field>

export default meta
type Story = StoryObj<typeof meta>

export const Vertical: Story = {
  render: () => (
    <div className="w-80">
      <Field>
        <FieldLabel>
          <FieldTitle>Username</FieldTitle>
          <FieldDescription>You received it via email.</FieldDescription>
        </FieldLabel>
        <FieldContent>
          <Input type="email" placeholder="you@example.com" />
        </FieldContent>
      </Field>
    </div>
  ),
}

export const Horizontal: Story = {
  render: () => (
    <div className="w-96">
      <Field orientation="horizontal">
        <FieldLabel>
          <FieldTitle>Username</FieldTitle>
        </FieldLabel>
        <FieldContent>
          <Input type="text" placeholder="johndoe" />
        </FieldContent>
      </Field>
    </div>
  ),
}

export const HorizontalWithTextarea: Story = {
  render: () => (
    <div className="w-96">
      <Field orientation="horizontal">
        <FieldLabel>
          <FieldTitle>Bio</FieldTitle>
          <FieldDescription>A short description about yourself.</FieldDescription>
        </FieldLabel>
        <FieldContent>
          <Textarea placeholder="Tell us about yourself..." rows={3} />
        </FieldContent>
      </Field>
    </div>
  ),
}

export const HorizontalWithDescriptionAndError: Story = {
  render: () => (
    <div className="w-96">
      <Field orientation="horizontal" data-invalid="true">
        <FieldLabel>
          <FieldTitle>Username</FieldTitle>
          <FieldDescription>Your public display name.</FieldDescription>
        </FieldLabel>
        <FieldContent>
          <Input type="text" placeholder="johndoe" />
          <FieldError errors={[{message: 'Username is already taken'}]} />
        </FieldContent>
      </Field>
    </div>
  ),
}

export const WithError: Story = {
  render: () => (
    <div className="w-80">
      <Field data-invalid="true">
        <FieldLabel>
          <FieldTitle>Password</FieldTitle>
        </FieldLabel>
        <FieldContent>
          <Input type="password" placeholder="••••••••" />
          <FieldError errors={[{message: 'Password must be at least 8 characters'}]} />
        </FieldContent>
      </Field>
    </div>
  ),
}

export const WithMultipleErrors: Story = {
  render: () => (
    <div className="w-80">
      <Field data-invalid="true">
        <FieldLabel>
          <FieldTitle>Username</FieldTitle>
        </FieldLabel>
        <FieldContent>
          <Input type="text" placeholder="johndoe" />
          <FieldError errors={[{message: 'Username is required'}, {message: 'Must be at least 3 characters'}]} />
        </FieldContent>
      </Field>
    </div>
  ),
}

export const WithFieldGroup: Story = {
  render: () => (
    <div className="w-80">
      <FieldGroup>
        <Field>
          <FieldLabel>
            <FieldTitle>First name</FieldTitle>
          </FieldLabel>
          <FieldContent>
            <Input type="text" placeholder="John" />
          </FieldContent>
        </Field>
        <Field>
          <FieldLabel>
            <FieldTitle>Last name</FieldTitle>
          </FieldLabel>
          <FieldContent>
            <Input type="text" placeholder="Doe" />
          </FieldContent>
        </Field>
      </FieldGroup>
    </div>
  ),
}

export const WithFieldSet: Story = {
  render: () => (
    <div className="w-80">
      <FieldSet>
        <FieldLegend>Contact Information</FieldLegend>
        <Field>
          <FieldLabel>
            <FieldTitle>Email</FieldTitle>
          </FieldLabel>
          <FieldContent>
            <Input type="email" placeholder="you@example.com" />
          </FieldContent>
        </Field>
        <Field>
          <FieldLabel>
            <FieldTitle>Phone</FieldTitle>
          </FieldLabel>
          <FieldContent>
            <Input type="tel" placeholder="+1 234 567 890" />
          </FieldContent>
        </Field>
      </FieldSet>
    </div>
  ),
}

export const WithSeparator: Story = {
  render: () => (
    <div className="w-80">
      <FieldGroup>
        <Field>
          <FieldLabel>
            <FieldTitle>Username</FieldTitle>
          </FieldLabel>
          <FieldContent>
            <Input type="text" placeholder="johndoe" />
          </FieldContent>
        </Field>
        <FieldSeparator>or</FieldSeparator>
        <Field>
          <FieldLabel>
            <FieldTitle>Email</FieldTitle>
          </FieldLabel>
          <FieldContent>
            <Input type="email" placeholder="you@example.com" />
          </FieldContent>
        </Field>
      </FieldGroup>
    </div>
  ),
}

export const ResponsiveOrientation: Story = {
  render: () => (
    <div className="w-80">
      <Field orientation="responsive">
        <FieldLabel>
          <FieldTitle>Responsive Label</FieldTitle>
        </FieldLabel>
        <FieldContent>
          <Input type="text" placeholder="Resize viewport to see orientation change" />
        </FieldContent>
      </Field>
    </div>
  ),
}

export const DisabledState: Story = {
  render: () => (
    <div className="w-80">
      <Field data-disabled="true">
        <FieldLabel>
          <FieldTitle>Disabled Field</FieldTitle>
        </FieldLabel>
        <FieldContent>
          <Input type="text" disabled value="Cannot edit" />
        </FieldContent>
      </Field>
    </div>
  ),
}
