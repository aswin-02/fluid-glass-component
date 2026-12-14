import type { Meta, StoryObj } from '@storybook/react-vite';
import { GlassTimePicker } from './GlassTimePicker';

const meta = {
  title: 'Form Controls/GlassTimePicker',
  component: GlassTimePicker,
  tags: ['autodocs'],
  parameters: {
    stageJustify: 'flex-start',
  },
  args: {
    label: 'Reminder time',
    defaultValue: '09:30',
    use12Hour: true,
  },
} satisfies Meta<typeof GlassTimePicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <div style={{ width: 240, maxWidth: '100%' }}>
      <GlassTimePicker {...args} />
    </div>
  ),
};
