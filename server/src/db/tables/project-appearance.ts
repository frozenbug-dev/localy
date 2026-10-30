// Kept free of drizzle imports: Zero mutators and the web app import it, and both run in the browser.
export const projectColors = [
  'gray',
  'red',
  'orange',
  'amber',
  'green',
  'teal',
  'blue',
  'indigo',
  'violet',
  'pink',
] as const
export type ProjectColor = (typeof projectColors)[number]

export const DEFAULT_PROJECT_COLOR: ProjectColor = 'blue'
