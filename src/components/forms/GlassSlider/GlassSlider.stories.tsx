import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { GlassPanel } from '../../../foundations';
import { GlassSlider } from './GlassSlider';

const SunDimIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
  </svg>
);

const SunBrightIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="5" />
    <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
  </svg>
);

const meta = {
  title: 'Form Controls/GlassSlider',
  component: GlassSlider,
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: 'select',
      options: ['clear', 'frosted', 'tinted', 'dark'],
    },
    thumbVariant: {
      control: 'select',
      options: ['clear', 'frosted', 'tinted', 'dark'],
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
    },
    orientation: {
      control: 'select',
      options: ['horizontal', 'vertical'],
    },
  },
  args: {
    label: 'Brightness',
    min: 0,
    max: 100,
    step: 1,
    showValue: true,
    size: 'md',
    variant: 'dark',
    thumbVariant: 'clear',
    orientation: 'horizontal',
  },
} satisfies Meta<typeof GlassSlider>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => {
    const [value, setValue] = useState(64);
    return (
      <div style={{ width: 320, maxWidth: '100%' }}>
        <GlassSlider
          {...args}
          value={value}
          onChange={setValue}
          formatValue={(v) => `${v}%`}
          leftIcon={<SunDimIcon />}
          rightIcon={<SunBrightIcon />}
        />
      </div>
    );
  },
};

export const VariantsAndSizes: Story = {
  render: () => (
    <GlassPanel variant="frosted" padding="lg" gap={18} style={{ width: 360, maxWidth: '100%' }}>
      <GlassSlider size="sm" variant="clear" label="Clear · Small" defaultValue={35} showValue />
      <GlassSlider size="md" variant="tinted" label="Tinted · Medium" defaultValue={65} showValue />
      <GlassSlider size="lg" variant="dark" label="Dark · Large" defaultValue={80} showValue />
      <GlassSlider label="Disabled" defaultValue={45} showValue disabled />
    </GlassPanel>
  ),
};

export const VerticalControlCenter: Story = {
  render: () => {
    const [brightness, setBrightness] = useState(72);
    const [volume, setVolume] = useState(48);

    return (
      <GlassPanel direction="row" variant="dark" padding="lg" gap={28}>
        <GlassSlider
          orientation="vertical"
          size="lg"
          variant="tinted"
          label="Light"
          value={brightness}
          onChange={setBrightness}
          showValue
          formatValue={(v) => `${v}%`}
          leftIcon={<SunDimIcon />}
          rightIcon={<SunBrightIcon />}
        />
        <GlassSlider
          orientation="vertical"
          size="lg"
          variant="dark"
          label="Audio"
          value={volume}
          onChange={setVolume}
          showValue
          formatValue={(v) => `${v}%`}
        />
      </GlassPanel>
    );
  },
};
