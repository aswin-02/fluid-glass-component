import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { GlassToggleButton } from './GlassToggleButton';

const PinIcon = ({ filled = false }: { filled?: boolean }) => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 17v5" />
    <path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z" />
  </svg>
);

const meta = {
  title: 'Components/GlassToggleButton',
  component: GlassToggleButton,
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: 'select',
      options: ['clear', 'frosted', 'tinted', 'dark'],
    },
    activeVariant: {
      control: 'select',
      options: ['clear', 'frosted', 'tinted', 'dark'],
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg', 'icon'],
    },
  },
  args: {
    variant: 'clear',
    activeVariant: 'tinted',
    size: 'md',
    hoverOverlay: true,
    clickAnimation: true,
  },
} satisfies Meta<typeof GlassToggleButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <GlassToggleButton
      {...args}
      defaultPressed
      icon={<PinIcon />}
      activeIcon={<PinIcon filled />}
    >
      Pinned
    </GlassToggleButton>
  ),
};

export const ControlledGroup: Story = {
  render: () => {
    const [bold, setBold] = useState(true);
    const [italic, setItalic] = useState(false);
    const [code, setCode] = useState(false);

    return (
      <div style={{ display: 'flex', gap: 10 }}>
        <GlassToggleButton size="sm" pressed={bold} onPressedChange={setBold}>
          Bold
        </GlassToggleButton>
        <GlassToggleButton size="sm" pressed={italic} onPressedChange={setItalic}>
          Italic
        </GlassToggleButton>
        <GlassToggleButton
          size="sm"
          pressed={code}
          onPressedChange={setCode}
          activeTintColor="#a855f7"
          activeTintOpacity={0.34}
        >
          Code
        </GlassToggleButton>
      </div>
    );
  },
};
