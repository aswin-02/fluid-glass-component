import type { Meta, StoryObj } from '@storybook/react-vite';
import { GlassPanel } from '../../../foundations';
import { GlassSwitch } from './GlassSwitch';

const meta = {
  title: 'Form Controls/GlassSwitch',
  component: GlassSwitch,
  tags: ['autodocs'],
  args: {
    label: 'Spatial audio',
    description: 'Adapts dynamically to head movement',
    defaultChecked: true,
  },
} satisfies Meta<typeof GlassSwitch>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Sizes: Story = {
  render: () => (
    <GlassPanel variant="frosted" padding="lg" gap={14}>
      <GlassSwitch size="sm" label="Small switch" />
      <GlassSwitch size="md" label="Medium switch" defaultChecked />
      <GlassSwitch size="lg" label="Large switch" defaultChecked />
    </GlassPanel>
  ),
};
