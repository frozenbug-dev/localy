import {defineMain} from '@storybook/tanstack-react/node'

export default defineMain({
  stories: ['../src/**/*.mdx', '../src/components/**/*.stories.@(js|jsx|mjs|ts|tsx)'],
  addons: [
    // '@chromatic-com/storybook',
    '@storybook/addon-vitest',
    '@storybook/addon-a11y',
    '@storybook/addon-docs',
    // '@storybook/addon-onboarding',
  ],
  framework: '@storybook/tanstack-react',
})
