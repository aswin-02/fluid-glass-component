import type { Meta, StoryObj } from '@storybook/react-vite';
import { GlassPanel } from '../../../foundations';
import { GlassRadio, GlassRadioGroup } from './GlassRadio';

const meta = {
  title: 'Form Controls/GlassRadio',
  component: GlassRadioGroup,
  tags: ['autodocs'],
} satisfies Meta<typeof GlassRadioGroup>;

export default meta;
type Story = StoryObj<Meta<typeof GlassRadioGroup>>;

export const Group: Story = {
  render: () => (
    <GlassPanel variant="frosted" padding="lg">
      <GlassRadioGroup label="Render mode" defaultValue="auto">
        <GlassRadio value="auto" label="Auto" description="Uses WebGL when a backdrop is set" />
        <GlassRadio value="webgl" label="WebGL" description="Always run the optical shader" />
        <GlassRadio value="css" label="CSS" description="Lightweight backdrop-filter only" />
      </GlassRadioGroup>
    </GlassPanel>
  ),
};
