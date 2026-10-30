import {render} from 'jsx-email'
import nodemailer from 'nodemailer'
import type {ReactElement} from 'react'

import {ENV} from '../env'
import {log} from './logger'

export const transporter = nodemailer.createTransport({
  host: ENV.SMTP.HOST,
  port: ENV.SMTP.PORT,
  secure: ENV.SMTP.PORT === 465,
  auth:
    ENV.SMTP.USER && ENV.SMTP.PASS
      ? {
          user: ENV.SMTP.USER,
          pass: ENV.SMTP.PASS,
        }
      : undefined,
})

interface SendEmail {
  to: string
  subject: string
  template: ReactElement
}

export async function sendEmail({to, subject, template}: SendEmail) {
  const html = await render(template)

  await transporter.sendMail({
    from: ENV.SMTP.FROM,
    to,
    subject,
    html,
  })

  log.debug({event: 'email_sent', to, subject})
}
