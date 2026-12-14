import type { Meta, StoryObj } from '@storybook/react-vite';
import { GlassNumberInput } from './GlassNumberInput';

const meta = {
  title: 'Form Controls/GlassNumberInput',
  component: GlassNumberInput,
  tags: ['autodocs'],
  args: {
    label: 'Blur radius',
    defaultValue: 16,
    min: 0,
    max: 64,
    step: 2,
    suffix: 'px',
  },
} satisfies Meta<typeof GlassNumberInput>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <div style={{ width: 240, maxWidth: '100%' }}>
      <GlassNumberInput {...args} />
    </div>
  ),
};
