import type { Meta, StoryObj } from '@storybook/react-vite';
import { FluidGlassButton } from './FluidGlassButton';

const SparkleIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2l2.2 6.8L21 11l-6.8 2.2L12 20l-2.2-6.8L3 11l6.8-2.2L12 2z" />
  </svg>
);

const PlayIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
    <path d="M8 5.14v14l11-7-11-7z" />
  </svg>
);

const HeartIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
  </svg>
);

const meta = {
  title: 'Components/FluidGlassButton',
  component: FluidGlassButton,
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: 'select',
      options: ['clear', 'frosted', 'tinted', 'dark'],
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg', 'icon'],
    },
    mode: {
      control: 'select',
      options: ['auto', 'webgl', 'css'],
    },
    radius: {
      control: 'text',
      description: 'Number in px or "pill"',
    },
    blur: {
      control: { type: 'range', min: 0, max: 2, step: 0.05 },
    },
    refraction: {
      control: { type: 'range', min: 0, max: 1.8, step: 0.05 },
    },
    dispersion: {
      control: { type: 'range', min: 0, max: 2, step: 0.05 },
    },
    specular: {
      control: { type: 'range', min: 0, max: 2, step: 0.05 },
    },
    tintColor: {
      control: 'color',
    },
    tintOpacity: {
      control: { type: 'range', min: 0, max: 1, step: 0.02 },
    },
    hoverOverlay: {
      control: 'boolean',
    },
    clickAnimation: {
      control: 'boolean',
    },
    rippleEnabled: { control: 'boolean' },
    rippleDistance: {
      control: { type: 'range', min: 0, max: 160, step: 8 },
      if: { arg: 'rippleEnabled', truthy: true },
    },
    onClick: { action: 'clicked' },
  },
  args: {
    children: 'Fluid Glass',
    variant: 'clear',
    size: 'lg',
    mode: 'auto',
    radius: 'pill',
    hoverOverlay: false,
    clickAnimation: true,
    rippleEnabled: false,
    rippleDistance: 88,
    loading: false,
    disabled: false,
  },
} satisfies Meta<typeof FluidGlassButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Clear: Story = {
  args: {
    variant: 'clear',
    leftIcon: <SparkleIcon />,
    children: 'Clear Fluid Glass',
  },
};

export const Frosted: Story = {
  args: {
    variant: 'frosted',
    children: 'Frosted Glass',
  },
};

export const Tinted: Story = {
  args: {
    variant: 'tinted',
    tintColor: '#3b82f6',
    tintOpacity: 0.28,
    leftIcon: <PlayIcon />,
    children: 'Tinted Action',
  },
};

export const Dark: Story = {
  args: {
    variant: 'dark',
    children: 'Dark Glass',
  },
};

export const SquircleLens: Story = {
  name: 'Squircle Lens (Horizon Bending)',
  args: {
    variant: 'clear',
    radius: 28,
    blur: 0.25,
    refraction: 1.15,
    dispersion: 0.45,
    specular: 0.1,
    style: { width: 140, height: 140, padding: 0 },
    children: 'Lens',
  },
};

export const SizesAndStates: Story = {
  render: (args) => (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: 14,
      }}
    >
      <FluidGlassButton {...args} size="sm">
        Small
      </FluidGlassButton>
      <FluidGlassButton {...args} size="md">
        Medium
      </FluidGlassButton>
      <FluidGlassButton {...args} size="lg">
        Large
      </FluidGlassButton>
      <FluidGlassButton {...args} size="icon" aria-label="Favorite">
        <HeartIcon />
      </FluidGlassButton>
      <FluidGlassButton {...args} size="md" loading>
        Loading
      </FluidGlassButton>
      <FluidGlassButton {...args} size="md" disabled>
        Disabled
      </FluidGlassButton>
    </div>
  ),
};

export const AllVariants: Story = {
  render: (args) => (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: 14,
      }}
    >
      <FluidGlassButton {...args} variant="clear" leftIcon={<PlayIcon />}>
        Clear
      </FluidGlassButton>
      <FluidGlassButton {...args} variant="frosted">
        Frosted
      </FluidGlassButton>
      <FluidGlassButton {...args} variant="tinted" tintColor="#3b82f6">
        Tinted
      </FluidGlassButton>
      <FluidGlassButton {...args} variant="dark">
        Dark
      </FluidGlassButton>
    </div>
  ),
};

export const CssFallbackMode: Story = {
  name: 'CSS Fallback Mode',
  args: {
    mode: 'css',
    variant: 'frosted',
    children: 'CSS Backdrop Filter',
  },
};
