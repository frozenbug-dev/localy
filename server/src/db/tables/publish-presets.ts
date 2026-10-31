// Kept free of drizzle imports: Zero mutators and the web app import it, and both run in the browser.
export const publishProviders = ['s3'] as const
export type PublishProvider = (typeof publishProviders)[number]

export const publishPathPresets = ['tolgee'] as const
export type PublishPathPreset = (typeof publishPathPresets)[number]
