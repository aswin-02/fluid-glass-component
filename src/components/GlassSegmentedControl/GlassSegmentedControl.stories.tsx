import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { GlassSegmentedControl } from './GlassSegmentedControl';

const meta = {
  title: 'Components/GlassSegmentedControl',
  component: GlassSegmentedControl,
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: 'select',
      options: ['clear', 'frosted', 'tinted', 'dark'],
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
    },
  },
  args: {
    variant: 'dark',
    size: 'md',
    options: [
      { value: 'day', label: 'Day' },
      { value: 'week', label: 'Week' },
      { value: 'month', label: 'Month' },
      { value: 'year', label: 'Year' },
    ],
  },
} satisfies Meta<typeof GlassSegmentedControl>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => {
    const [period, setPeriod] = useState('week');

    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
        <GlassSegmentedControl
          {...args}
          value={period}
          onChange={setPeriod}
          options={[
            { value: 'day', label: 'Day' },
            { value: 'week', label: 'Week' },
            { value: 'month', label: 'Month' },
            { value: 'year', label: 'Year' },
          ]}
        />
        <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.75)' }}>
          Active view: <strong>{period}</strong>
        </span>
      </div>
    );
  },
};

export const SizesAndFullWidth: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14, width: 380, maxWidth: '100%', alignItems: 'center' }}>
      <GlassSegmentedControl
        size="sm"
        defaultValue="list"
        options={[
          { value: 'list', label: 'List' },
          { value: 'grid', label: 'Grid' },
          { value: 'board', label: 'Board', disabled: true },
        ]}
      />
      <GlassSegmentedControl
        size="lg"
        fullWidth
        variant="clear"
        defaultValue="photos"
        options={[
          { value: 'photos', label: 'Photos' },
          { value: 'videos', label: 'Videos' },
          { value: 'albums', label: 'Albums' },
        ]}
      />
    </div>
  ),
};
