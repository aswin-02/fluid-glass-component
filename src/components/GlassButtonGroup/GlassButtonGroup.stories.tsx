import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { FluidGlassButton } from '../FluidGlassButton';
import { GlassIconButton } from '../GlassIconButton';
import { GlassToggleButton } from '../GlassToggleButton';
import { GlassButtonGroup } from './GlassButtonGroup';

const AlignLeftIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <line x1="21" y1="6" x2="3" y2="6" />
    <line x1="15" y1="12" x2="3" y2="12" />
    <line x1="17" y1="18" x2="3" y2="18" />
  </svg>
);

const AlignCenterIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <line x1="21" y1="6" x2="3" y2="6" />
    <line x1="17" y1="12" x2="7" y2="12" />
    <line x1="19" y1="18" x2="5" y2="18" />
  </svg>
);

const AlignRightIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <line x1="21" y1="6" x2="3" y2="6" />
    <line x1="21" y1="12" x2="9" y2="12" />
    <line x1="21" y1="18" x2="7" y2="18" />
  </svg>
);

const meta = {
  title: 'Components/GlassButtonGroup',
  component: GlassButtonGroup,
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: 'select',
      options: ['clear', 'frosted', 'tinted', 'dark'],
    },
    orientation: {
      control: 'select',
      options: ['horizontal', 'vertical'],
    },
  },
  args: {
    attached: true,
    orientation: 'horizontal',
    variant: 'clear',
    children: null,
  },
} satisfies Meta<typeof GlassButtonGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Attached: Story = {
  render: (args) => (
    <GlassButtonGroup {...args}>
      <FluidGlassButton>Day</FluidGlassButton>
      <FluidGlassButton>Week</FluidGlassButton>
      <FluidGlassButton>Month</FluidGlassButton>
    </GlassButtonGroup>
  ),
};

export const ToggleFormattingBar: Story = {
  render: () => {
    const [align, setAlign] = useState<'left' | 'center' | 'right'>('left');

    return (
      <GlassButtonGroup aria-label="Text alignment">
        <GlassToggleButton
          size="icon"
          aria-label="Align left"
          pressed={align === 'left'}
          onPressedChange={() => setAlign('left')}
          icon={<AlignLeftIcon />}
        />
        <GlassToggleButton
          size="icon"
          aria-label="Align center"
          pressed={align === 'center'}
          onPressedChange={() => setAlign('center')}
          icon={<AlignCenterIcon />}
        />
        <GlassToggleButton
          size="icon"
          aria-label="Align right"
          pressed={align === 'right'}
          onPressedChange={() => setAlign('right')}
          icon={<AlignRightIcon />}
        />
      </GlassButtonGroup>
    );
  },
};

export const SpacedAndVertical: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 24, alignItems: 'center', flexWrap: 'wrap' }}>
      <GlassButtonGroup attached={false} gap={10}>
        <GlassIconButton aria-label="Align left" icon={<AlignLeftIcon />} />
        <GlassIconButton aria-label="Align center" icon={<AlignCenterIcon />} />
        <GlassIconButton aria-label="Align right" icon={<AlignRightIcon />} />
      </GlassButtonGroup>
      <GlassButtonGroup orientation="vertical" variant="frosted">
        <FluidGlassButton size="sm">Overview</FluidGlassButton>
        <FluidGlassButton size="sm">Analytics</FluidGlassButton>
        <FluidGlassButton size="sm">Settings</FluidGlassButton>
      </GlassButtonGroup>
    </div>
  ),
};
