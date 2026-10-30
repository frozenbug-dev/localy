import * as z from 'zod'

import {Bool, defineEnvironment, Host, Port, Url} from './lib/util/env-builder'

// All environment variables must be defined here and then imported in the rest of the package.
// Always specify a default value for an env var! Don't let the user create a .env file
// unless necessary (e.g. to test external service connections like Stripe).
//
// The application MUST start with the default env vars.

export const ENV = defineEnvironment($ => ({
  HOST: $('HOST', Host('127.0.0.1')),
  PORT: $('PORT', Port(4000)),

  APP_NAME: $('APP_NAME', z.string().default('skeleton')),

  NODE_ENV: $('NODE_ENV', z.enum(['development', 'production', 'test']).default('development')),

  /** must be the url from which the backend is hosted from, same as frontend most often */
  PUBLIC_URL: $('PUBLIC_URL', Url('http://localhost:3000')),
  ALLOWED_ORIGINS: $(
    'ALLOWED_ORIGINS',
    z
      .string()
      .default('http://localhost:3000')
      .transform(s => s.split(','))
      .pipe(z.url().array())
  ),

  DATABASE: {
    URL: $('DATABASE_URL', Url('postgresql://postgres:postgres@localhost:5432/postgres')),
  },

  AUTH: {
    SECRET: $('AUTH_SECRET', z.string().default('changeme_71acfb87ea601a1fb9c69546d16a729f')),
  },

  SOCIAL_PROVIDERS: {
    GOOGLE: {
      CLIENT_ID: $('GOOGLE_CLIENT_ID', z.string({message: 'GOOGLE_CLIENT_ID is missing.'}).optional()),
      CLIENT_SECRET: $('GOOGLE_CLIENT_SECRET', z.string({message: 'GOOGLE_CLIENT_SECRET is missing.'}).optional()),
    },
  },

  SMTP: {
    HOST: $('SMTP_HOST', z.string().default('localhost')),
    PORT: $('SMTP_PORT', Port(1025)),
    USER: $('SMTP_USER', z.string().optional()),
    PASS: $('SMTP_PASS', z.string().optional()),
    FROM: $('SMTP_FROM', z.string().default('noreply@webamboos.dev')),
  },

  STORAGE: {
    PROVIDER: $('STORAGE_PROVIDER', z.enum(['s3', 'local']).default('local')),
    /** in the case of local storage it will prefix all keys with this path */
    BASE_PATH: $('STORAGE_BASE_PATH', z.string().default('.storage')),

    /** prefix for S3 keys. Defaults to '' (no prefix). */
    S3_BASE_PATH: $('STORAGE_S3_BASE_PATH', z.string().default('')),

    PUBLIC_URL: $('STORAGE_PUBLIC_URL', Url('http://localhost:3000')),

    /** falls back to `AWS_ACCESS_KEY_ID` if not provided */
    S3_ACCESS_KEY_ID: $('STORAGE_S3_ACCESS_KEY_ID', z.string().optional()),
    AWS_ACCESS_KEY_ID: $('AWS_ACCESS_KEY_ID', z.string().optional()),

    /** falls back to `AWS_SECRET_ACCESS_KEY` if not provided */
    S3_SECRET_ACCESS_KEY: $('STORAGE_S3_SECRET_ACCESS_KEY', z.string().optional()),
    AWS_SECRET_ACCESS_KEY: $('AWS_SECRET_ACCESS_KEY', z.string().optional()),

    S3_BUCKET: $('STORAGE_S3_BUCKET', z.string().optional()),
    S3_REGION: $('STORAGE_S3_REGION', z.string().optional()),
    S3_ENDPOINT: $('STORAGE_S3_ENDPOINT', z.string().optional()),
    /** Whether to force path style URLs for S3 objects (e.g., https://s3.amazonaws.com/<bucketName>/<key> instead of https://<bucketName>.s3.amazonaws.com/<key> */
    S3_FORCE_PATH_STYLE: $('STORAGE_S3_FORCE_PATH_STYLE', Bool(false)),
  },

  WORKERS: {
    CONCURRENCY: $('WORKERS_CONCURRENCY', z.coerce.number().int().min(1).default(2)),
  },
}))
