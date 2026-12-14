import type { Meta, StoryObj } from '@storybook/react-vite';
import { GlassPasswordInput } from './GlassPasswordInput';

const meta = {
  title: 'Form Controls/GlassPasswordInput',
  component: GlassPasswordInput,
  tags: ['autodocs'],
  args: {
    label: 'Password',
    placeholder: 'Enter your password',
    showStrength: true,
    defaultValue: 'FluidGlass!26',
  },
} satisfies Meta<typeof GlassPasswordInput>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <div style={{ width: 320, maxWidth: '100%' }}>
      <GlassPasswordInput {...args} />
    </div>
  ),
};
