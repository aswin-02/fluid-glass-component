import type { Meta, StoryObj } from '@storybook/react-vite';
import { GlassDatePicker } from './GlassDatePicker';

const meta = {
  title: 'Form Controls/GlassDatePicker',
  component: GlassDatePicker,
  tags: ['autodocs'],
  parameters: {
    stageJustify: 'flex-start',
  },
  args: {
    label: 'Release date',
    defaultValue: '2026-12-13',
  },
} satisfies Meta<typeof GlassDatePicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <div style={{ width: 284, maxWidth: '100%' }}>
      <GlassDatePicker {...args} />
    </div>
  ),
};
