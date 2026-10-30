import type {Meta, StoryObj} from '@storybook/tanstack-react'

import {Button} from './button'
import {Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle} from './card'

const meta = {
  title: 'UI/Card',
  component: Card,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof Card>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: () => (
    <Card className="w-100">
      <CardHeader>
        <CardTitle>Card Title</CardTitle>
      </CardHeader>
      <CardContent>
        <p>This is some card content. It can contain any text or elements you need.</p>
      </CardContent>
      <CardFooter>
        <Button>Action</Button>
      </CardFooter>
    </Card>
  ),
}

export const WithDescription: Story = {
  render: () => (
    <Card className="w-100">
      <CardHeader>
        <CardTitle>Card Title</CardTitle>
        <CardDescription>
          This is a description that provides additional context about the card content.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <p>This is some card content with a description above.</p>
      </CardContent>
    </Card>
  ),
}

export const WithAction: Story = {
  render: () => (
    <Card className="w-100">
      <CardHeader>
        <CardTitle>Card Title</CardTitle>
        <CardAction>
          <Button size="sm" variant="outline">
            Edit
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent>
        <p>This card has an action button in the header.</p>
      </CardContent>
    </Card>
  ),
}

export const Small: Story = {
  render: () => (
    <Card className="w-100" size="sm">
      <CardHeader>
        <CardTitle>Small Card</CardTitle>
      </CardHeader>
      <CardContent>
        <p>This is a small-sized card with reduced padding and gaps.</p>
      </CardContent>
      <CardFooter>
        <Button size="sm">Action</Button>
      </CardFooter>
    </Card>
  ),
}

export const WithImage: Story = {
  render: () => (
    <Card className="w-100">
      <img src="https://placehold.co/600x400.png" alt="Placeholder" />
      <CardHeader>
        <CardTitle>Card with Image</CardTitle>
        <CardDescription>A beautiful placeholder image at the top of this card.</CardDescription>
      </CardHeader>
      <CardContent>
        <p>This card demonstrates the image styling with rounded corners and no top padding.</p>
      </CardContent>
      <CardFooter>
        <Button>Learn More</Button>
      </CardFooter>
    </Card>
  ),
}
