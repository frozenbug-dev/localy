import {Body, Button, Container, Head, Html, Preview, Section, Text, Tailwind} from 'jsx-email'
// @ts-ignore
import React from 'react'

import {ENV} from '../../env'

interface TemplateProps {
  userName: string
  url: string
}

export const DeleteAccountTemplate = ({userName, url}: TemplateProps) => (
  <Html>
    <Head />
    <Preview>Confirm account deletion</Preview>
    <Tailwind
      config={{
        theme: {
          extend: {
            colors: {
              brand: '#007291',
              danger: '#dc2626',
            },
          },
        },
      }}
      production={ENV.NODE_ENV === 'production'}
    >
      <Body className="bg-gray-50 font-sans">
        <Container className="mx-auto mb-16 bg-white px-12 pb-12 pt-5">
          <Section>
            <Text className="text-left text-base leading-6 text-gray-600">Hello {userName},</Text>
            <Text className="text-left text-base leading-6 text-gray-600">
              You requested to delete your account. This action is irreversible and all your data will be permanently
              removed.
            </Text>

            <Text className="text-left text-base leading-6 text-red-600">
              <strong>Warning:</strong> This action cannot be undone.
            </Text>

            <Section className="my-8 text-center">
              <Button
                href={url}
                height={48}
                width={200}
                className="rounded-md bg-danger px-6 py-3 text-center text-base font-bold text-white no-underline"
              >
                Delete My Account
              </Button>
            </Section>

            <Text className="text-left text-base leading-6 text-gray-600">
              If you did not request this, you can safely ignore this email. Your account will remain active.
            </Text>

            <hr className="my-5 border-gray-200" />

            <Text className="text-left text-sm leading-5 text-gray-500">
              If the button does not work, copy and paste this link into your browser:
            </Text>
            <Text className="break-all text-left text-sm leading-5 text-brand">{url}</Text>
          </Section>
        </Container>
      </Body>
    </Tailwind>
  </Html>
)
