import {Body, Container, Head, Html, Preview, Section, Text, Tailwind} from 'jsx-email'
// @ts-ignore
import React from 'react'

import {ENV} from '../../env'

interface TemplateProps {
  email: string
  otp: string
  type: 'sign-in' | 'email-verification' | 'forget-password' | 'change-email'
}

function getSubject(type: TemplateProps['type']) {
  switch (type) {
    case 'sign-in':
      return 'Sign in to your account'
    case 'email-verification':
      return 'Verify your email address'
    case 'forget-password':
      return 'Reset your password'
    case 'change-email':
      return 'Confirm your email change'
  }
}

export const ConfirmEmailTemplate = ({email, otp, type}: TemplateProps) => {
  const subject = getSubject(type)

  return (
    <Html>
      <Head />
      <Preview>
        {subject} - Your verification code is {otp}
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
                {type === 'sign-in' && 'Use the code below to sign in to your account.'}
                {type === 'email-verification' && 'Use the code below to verify your email address.'}
                {type === 'forget-password' && 'Use the code below to reset your password.'}
                {type === 'change-email' && 'Use the code below to confirm your email change.'}
              </Text>

              <Section className="my-8 text-center">
                <Text className="text-center text-4xl font-bold tracking-widest text-brand">{otp}</Text>
              </Section>

              <Text className="text-left text-base leading-6 text-gray-600">
                This code will expire in 5 minutes. If you did not request this code, you can safely ignore this email.
              </Text>

              <hr className="my-5 border-gray-200" />

              <Text className="text-left text-sm leading-5 text-gray-500">Sent to {email}</Text>
            </Section>
          </Container>
        </Body>
      </Tailwind>
    </Html>
  )
}
