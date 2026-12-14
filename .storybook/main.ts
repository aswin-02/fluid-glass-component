import type { StorybookConfig } from '@storybook/react-vite';

const config: StorybookConfig = {
  stories: ['../src/GettingStarted.mdx', '../src/**/*.stories.@(ts|tsx|mdx)'],
  storySorts: [{ order: ['Introduction', 'Foundations', 'Components', 'Form Controls'] }],
  addons: ['@storybook/addon-docs'],
  framework: {
    name: '@storybook/react-vite',
    options: {},
  },
};

export default config;
