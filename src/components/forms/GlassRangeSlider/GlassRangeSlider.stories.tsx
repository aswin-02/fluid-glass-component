import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { GlassPanel } from '../../../foundations';
import { GlassRangeSlider } from './GlassRangeSlider';
import type { GlassRangeValue } from './types';

const meta = {
  title: 'Form Controls/GlassRangeSlider',
  component: GlassRangeSlider,
  tags: ['autodocs'],
  args: {
    label: 'Price range',
    min: 0,
    max: 500,
    step: 10,
    minDistance: 40,
    showValue: true,
    variant: 'tinted',
  },
} satisfies Meta<typeof GlassRangeSlider>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => {
    const [range, setRange] = useState<GlassRangeValue>([80, 320]);
    return (
      <div style={{ width: 340, maxWidth: '100%' }}>
        <GlassRangeSlider
          {...args}
          value={range}
          onChange={setRange}
          formatValue={(v) => `$${v}`}
        />
      </div>
    );
  },
};

export const Vertical: Story = {
  render: () => (
    <GlassPanel variant="dark" padding="lg">
      <GlassRangeSlider
        orientation="vertical"
        label="EQ Band"
        defaultValue={[20, 75]}
        showValue
      />
    </GlassPanel>
  ),
};
