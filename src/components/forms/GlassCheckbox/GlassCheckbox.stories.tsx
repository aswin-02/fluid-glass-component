import type { Meta, StoryObj } from '@storybook/react-vite';
import { GlassPanel } from '../../../foundations';
import { GlassCheckbox } from './GlassCheckbox';

const meta = {
  title: 'Form Controls/GlassCheckbox',
  component: GlassCheckbox,
  tags: ['autodocs'],
  args: {
    label: 'Enable optical refraction',
    description: 'Uses WebGL when a backdrop image is available',
    defaultChecked: true,
  },
} satisfies Meta<typeof GlassCheckbox>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const States: Story = {
  render: () => (
    <GlassPanel variant="frosted" padding="lg" gap={12}>
      <GlassCheckbox label="Unchecked" />
      <GlassCheckbox label="Checked" defaultChecked />
      <GlassCheckbox label="Indeterminate" indeterminate />
      <GlassCheckbox label="Disabled" defaultChecked disabled />
    </GlassPanel>
  ),
};
