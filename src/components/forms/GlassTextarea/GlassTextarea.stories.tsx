import type { Meta, StoryObj } from '@storybook/react-vite';
import { GlassTextarea } from './GlassTextarea';

const meta = {
  title: 'Form Controls/GlassTextarea',
  component: GlassTextarea,
  tags: ['autodocs'],
  args: {
    label: 'Release notes',
    placeholder: 'Describe what changed in this build…',
    autoResize: true,
    showCount: true,
    maxLength: 240,
  },
} satisfies Meta<typeof GlassTextarea>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <div style={{ width: 360, maxWidth: '100%' }}>
      <GlassTextarea {...args} />
    </div>
  ),
};
