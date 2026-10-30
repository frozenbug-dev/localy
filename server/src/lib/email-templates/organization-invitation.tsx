import {Body, Button, Container, Head, Html, Preview, Section, Text, Tailwind} from 'jsx-email'
// @ts-ignore
import React from 'react'

import {ENV} from '../../env'

interface TemplateProps {
  email: string
  organizationName: string
  inviterName: string
  url: string
}

export const OrganizationInvitationTemplate = ({email, organizationName, inviterName, url}: TemplateProps) => (
  <Html>
    <Head />
    <Preview>
      {inviterName} invited you to join {organizationName}
    </Preview>
    <Tailwind
      config={{
        theme: {
          extend: {
            colors: {
              brand: '#007291',
            },
          },
        },
      }}
      production={ENV.NODE_ENV === 'production'}
    >
      <Body className="bg-gray-50 font-sans">
        <Container className="mx-auto mb-16 bg-white px-12 pb-12 pt-5">
          <Section>
            <Text className="text-left text-base leading-6 text-gray-600">Hello,</Text>
            <Text className="text-left text-base leading-6 text-gray-600">
              <strong>{inviterName}</strong> invited you to join <strong>{organizationName}</strong> on {ENV.APP_NAME}.
            </Text>

            <Section className="my-8 text-center">
              <Button
                href={url}
                height={48}
                width={220}
                className="rounded-md bg-brand px-6 py-3 text-center text-base font-bold text-white no-underline"
              >
                View Invitation
              </Button>
            </Section>

            <Text className="text-left text-base leading-6 text-gray-600">
              If you were not expecting this invitation, you can safely ignore this email.
            </Text>

            <hr className="my-5 border-gray-200" />

            <Text className="text-left text-sm leading-5 text-gray-500">
              If the button does not work, copy and paste this link into your browser:
            </Text>
            <Text className="break-all text-left text-sm leading-5 text-brand">{url}</Text>

            <Text className="text-left text-sm leading-5 text-gray-500">Sent to {email}</Text>
          </Section>
        </Container>
      </Body>
    </Tailwind>
  </Html>
)
