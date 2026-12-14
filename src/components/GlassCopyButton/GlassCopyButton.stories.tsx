import type { Meta, StoryObj } from '@storybook/react-vite';
import { GlassCopyButton } from './GlassCopyButton';

const meta = {
  title: 'Components/GlassCopyButton',
  component: GlassCopyButton,
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: 'select',
      options: ['clear', 'frosted', 'tinted', 'dark'],
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg', 'icon'],
    },
  },
  args: {
    value: 'pnpm add liquid-glass-component',
    children: 'Copy Command',
    copiedLabel: 'Copied!',
    variant: 'clear',
    hoverOverlay: true,
    clickAnimation: true,
  },
} satisfies Meta<typeof GlassCopyButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Variants: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
      <GlassCopyButton value="npm i liquid-glass-component" copiedLabel="Copied!">
        Copy Snippet
      </GlassCopyButton>
      <GlassCopyButton
        value="https://liquid-glass.dev"
        aria-label="Copy URL"
        variant="frosted"
      />
      <GlassCopyButton
        size="sm"
        value="fg-token-2026"
        copiedLabel="Copied Key"
        variant="tinted"
      >
        Copy Key
      </GlassCopyButton>
    </div>
  ),
};
