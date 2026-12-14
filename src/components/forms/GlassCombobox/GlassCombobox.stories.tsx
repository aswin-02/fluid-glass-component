import type { Meta, StoryObj } from '@storybook/react-vite';
import { GlassCombobox } from './GlassCombobox';

const meta = {
  title: 'Form Controls/GlassCombobox',
  component: GlassCombobox,
  tags: ['autodocs'],
  parameters: {
    stageJustify: 'flex-start',
  },
  args: {
    label: 'Framework',
    placeholder: 'Search frameworks…',
    options: [
      { value: 'react', label: 'React 19' },
      { value: 'next', label: 'Next.js' },
      { value: 'vite', label: 'Vite' },
      { value: 'remix', label: 'Remix' },
      { value: 'astro', label: 'Astro' },
    ],
  },
} satisfies Meta<typeof GlassCombobox>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <div style={{ width: 320, maxWidth: '100%' }}>
      <GlassCombobox {...args} />
    </div>
  ),
};
