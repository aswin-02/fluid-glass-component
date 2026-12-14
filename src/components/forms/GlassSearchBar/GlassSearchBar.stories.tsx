import type { Meta, StoryObj } from '@storybook/react-vite';
import { GlassSearchBar } from './GlassSearchBar';

const meta = {
  title: 'Form Controls/GlassSearchBar',
  component: GlassSearchBar,
  tags: ['autodocs'],
  args: {
    placeholder: 'Search components, tokens, or stories…',
    shortcut: '⌘K',
    size: 'md',
    variant: 'dark',
  },
} satisfies Meta<typeof GlassSearchBar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <div style={{ width: 360, maxWidth: '100%' }}>
      <GlassSearchBar {...args} />
    </div>
  ),
};
