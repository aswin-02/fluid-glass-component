import type { Meta, StoryObj } from '@storybook/react-vite';
import { GlassPanel } from '../../../foundations';
import { GlassTextInput } from './GlassTextInput';

const meta = {
  title: 'Form Controls/GlassTextInput',
  component: GlassTextInput,
  tags: ['autodocs'],
  args: {
    label: 'Email address',
    placeholder: 'alex@example.com',
    clearable: true,
    size: 'md',
    variant: 'dark',
  },
} satisfies Meta<typeof GlassTextInput>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <div style={{ width: 320, maxWidth: '100%' }}>
      <GlassTextInput {...args} />
    </div>
  ),
};

export const States: Story = {
  render: () => (
    <GlassPanel variant="frosted" padding="lg" gap={14} style={{ width: 360, maxWidth: '100%' }}>
      <GlassTextInput label="Username" defaultValue="aswin" clearable helperText="Visible on your profile" />
      <GlassTextInput label="Workspace URL" placeholder="team-alpha" error="This slug is already taken" />
      <GlassTextInput label="Disabled" defaultValue="Read-only value" disabled />
    </GlassPanel>
  ),
};
