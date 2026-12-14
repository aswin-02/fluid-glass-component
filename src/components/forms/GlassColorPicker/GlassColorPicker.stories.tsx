import type { Meta, StoryObj } from '@storybook/react-vite';
import { GlassColorPicker } from './GlassColorPicker';

const meta = {
  title: 'Form Controls/GlassColorPicker',
  component: GlassColorPicker,
  tags: ['autodocs'],
  parameters: {
    stageJustify: 'flex-start',
  },
  args: {
    label: 'Tint color',
    defaultValue: '#3b82f6',
    showAlpha: true,
  },
} satisfies Meta<typeof GlassColorPicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <div style={{ width: 260, maxWidth: '100%' }}>
      <GlassColorPicker {...args} />
    </div>
  ),
};
