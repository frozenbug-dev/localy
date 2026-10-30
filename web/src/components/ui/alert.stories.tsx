import type {Meta, StoryObj} from '@storybook/tanstack-react'
import {AlertCircle, CheckCircle, Info, X} from 'lucide-react'

import {Alert, AlertAction, AlertDescription, AlertTitle} from './alert'
import {Button} from './button'

const meta = {
  title: 'UI/Alert',
  component: Alert,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: 'select',
      options: ['default', 'destructive'],
    },
  },
} satisfies Meta<typeof Alert>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: () => (
    <Alert className="w-100">
      <AlertTitle>Default Alert</AlertTitle>
      <AlertDescription>This is a standard alert message.</AlertDescription>
    </Alert>
  ),
}

export const Destructive: Story = {
  render: () => (
    <Alert className="w-100" variant="destructive">
      <AlertTitle>Destructive Alert</AlertTitle>
      <AlertDescription>This action cannot be undone.</AlertDescription>
    </Alert>
  ),
}

export const WithIcon: Story = {
  render: () => (
    <Alert className="w-100">
      <Info />
      <AlertTitle>Alert with Icon</AlertTitle>
      <AlertDescription>This alert includes an icon for visual emphasis.</AlertDescription>
    </Alert>
  ),
}

export const DestructiveWithIcon: Story = {
  render: () => (
    <Alert className="w-100" variant="destructive">
      <AlertCircle />
      <AlertTitle>Error</AlertTitle>
      <AlertDescription>Something went wrong. Please try again later.</AlertDescription>
    </Alert>
  ),
}

export const WithAction: Story = {
  render: () => (
    <Alert className="w-100">
      <CheckCircle />
      <AlertTitle>Success</AlertTitle>
      <AlertDescription>Your changes have been saved successfully.</AlertDescription>
      <AlertAction>
        <Button size="xs" variant="ghost">
          <X />
        </Button>
      </AlertAction>
    </Alert>
  ),
}

export const WithLongDescription: Story = {
  render: () => (
    <Alert className="w-100">
      <Info />
      <AlertTitle>Important Notice</AlertTitle>
      <AlertDescription>
        This is a longer description that spans multiple lines. It provides detailed context about the alert and what
        actions the user should take next.
      </AlertDescription>
    </Alert>
  ),
}
