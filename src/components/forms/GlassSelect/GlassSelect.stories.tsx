import type { Meta, StoryObj } from '@storybook/react-vite';
import { GlassSelect } from './GlassSelect';

const meta = {
  title: 'Form Controls/GlassSelect',
  component: GlassSelect,
  tags: ['autodocs'],
  parameters: {
    stageJustify: 'flex-start',
  },
  args: {
    label: 'Glass preset',
    clearable: true,
    defaultValue: 'frosted',
    options: [
      { value: 'clear', label: 'Clear', description: 'High transparency with sharp refraction' },
      { value: 'frosted', label: 'Frosted', description: 'Soft diffused backdrop blur' },
      { value: 'tinted', label: 'Tinted', description: 'Subtle sky-blue glaze' },
      { value: 'dark', label: 'Dark', description: 'Deep smoked glass' },
    ],
  },
} satisfies Meta<typeof GlassSelect>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <div style={{ width: 320, maxWidth: '100%' }}>
      <GlassSelect {...args} />
    </div>
  ),
};
