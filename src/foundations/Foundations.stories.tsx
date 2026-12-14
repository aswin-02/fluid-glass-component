import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  GlassContainer,
  GlassDivider,
  GlassHighlight,
  GlassLens,
  GlassOverlay,
  GlassPanel,
  GlassProvider,
  GlassSurface,
} from './index';
import { FluidGlassButton } from '../components/FluidGlassButton';

const meta = {
  title: 'Foundations/Overview',
  component: GlassSurface,
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: 'select',
      options: ['clear', 'frosted', 'tinted', 'dark'],
    },
    elevation: {
      control: 'select',
      options: ['none', 'sm', 'md', 'lg', 'floating'],
    },
    radius: {
      control: { type: 'range', min: 0, max: 40, step: 2 },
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
  },
} satisfies Meta<typeof GlassSurface>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Surface: Story = {
  name: 'GlassSurface',
  args: {
    variant: 'clear',
    radius: 24,
    elevation: 'lg',
  },
  render: (args) => (
    <GlassSurface {...args} style={{ width: 260, height: 120, padding: 20 }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <strong style={{ fontSize: 15 }}>GlassSurface</strong>
        <span style={{ fontSize: 13, opacity: 0.8 }}>
          Base optical glass material primitive
        </span>
      </div>
    </GlassSurface>
  ),
};

export const Container: Story = {
  name: 'GlassContainer',
  render: () => (
    <GlassContainer
      variant="clear"
      padding="lg"
      direction="row"
      align="center"
      justify="between"
      gap={16}
      maxWidth={440}
    >
      <div>
        <div style={{ fontWeight: 600, fontSize: 15 }}>GlassContainer</div>
        <div style={{ fontSize: 13, opacity: 0.78 }}>
          Reusable flex wrapper with padding & gap presets
        </div>
      </div>
      <FluidGlassButton size="sm" variant="tinted">
        Action
      </FluidGlassButton>
    </GlassContainer>
  ),
};

export const Panel: Story = {
  name: 'GlassPanel',
  render: () => (
    <GlassPanel
      maxWidth={360}
      header={
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <strong style={{ fontSize: 15 }}>GlassPanel</strong>
          <span style={{ fontSize: 12, opacity: 0.7 }}>Elevated Frosted</span>
        </div>
      }
      footer={
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
          <FluidGlassButton size="sm" variant="clear">
            Cancel
          </FluidGlassButton>
          <FluidGlassButton size="sm" variant="tinted">
            Apply
          </FluidGlassButton>
        </div>
      }
    >
      <p style={{ margin: 0, fontSize: 13, lineHeight: 1.5, opacity: 0.85 }}>
        Elevated glass surface with header, footer, and luminous GlassDivider
        separators built in.
      </p>
    </GlassPanel>
  ),
};

export const Divider: Story = {
  name: 'GlassDivider',
  render: () => (
    <GlassPanel maxWidth={340} variant="dark" padding="md">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ fontSize: 13 }}>Subtle</div>
        <GlassDivider variant="subtle" />
        <div style={{ fontSize: 13 }}>Luminous</div>
        <GlassDivider variant="luminous" />
        <div style={{ fontSize: 13 }}>Etched</div>
        <GlassDivider variant="etched" />
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            marginTop: 4,
            height: 28,
          }}
        >
          <span style={{ fontSize: 13 }}>Left</span>
          <GlassDivider orientation="vertical" variant="luminous" />
          <span style={{ fontSize: 13 }}>Right</span>
        </div>
      </div>
    </GlassPanel>
  ),
};

export const Lens: Story = {
  name: 'GlassLens',
  render: () => (
    <div style={{ display: 'flex', gap: 20, alignItems: 'center' }}>
      <GlassLens size={130} radius="pill" magnification={1.3} refraction={1.25}>
        <span style={{ fontSize: 13, fontWeight: 600 }}>1.3× Loupe</span>
      </GlassLens>
      <GlassLens size={130} radius={28} magnification={1.15} refraction={1.2}>
        <span style={{ fontSize: 13, fontWeight: 600 }}>Squircle</span>
      </GlassLens>
    </div>
  ),
};

export const Highlight: Story = {
  name: 'GlassHighlight',
  render: () => (
    <div
      style={{
        position: 'relative',
        width: 240,
        height: 110,
        borderRadius: 24,
        background: 'rgba(255, 255, 255, 0.08)',
        backdropFilter: 'blur(12px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#fff',
        fontSize: 14,
        fontWeight: 500,
      }}
    >
      <GlassHighlight intensity={1.3} pointerActive={0.9} pointerX={0.3} pointerY={0.25} />
      Standalone GlassHighlight
    </div>
  ),
};

export const Overlay: Story = {
  name: 'GlassOverlay',
  render: () => {
    const [open, setOpen] = useState(false);
    return (
      <>
        <FluidGlassButton variant="frosted" onClick={() => setOpen(true)}>
          Open GlassOverlay
        </FluidGlassButton>

        <GlassOverlay
          open={open}
          fixed
          blur={6}
          dim={0.62}
          onDismiss={() => setOpen(false)}
        >
          <GlassPanel
            variant="clear"
            elevation="floating"
            maxWidth={320}
            header={<strong>Overlay Modal</strong>}
            footer={
              <FluidGlassButton size="sm" onClick={() => setOpen(false)}>
                Dismiss
              </FluidGlassButton>
            }
          >
            <span style={{ fontSize: 13 }}>
              Soft background dark shadow behind the modal — click outside or
              press Dismiss to close.
            </span>
          </GlassPanel>
        </GlassOverlay>
      </>
    );
  },
};

export const ProviderOverrides: Story = {
  name: 'GlassProvider (Global Config)',
  render: () => (
    <GlassProvider
      variant="tinted"
      tintColor="#a855f7"
      tintOpacity={0.3}
      blur={0.9}
      refraction={1.2}
    >
      <GlassContainer direction="row" gap={12} padding="md">
        <FluidGlassButton size="sm">Inherited Purple</FluidGlassButton>
        <FluidGlassButton size="sm" variant="clear">
          Local Clear Override
        </FluidGlassButton>
      </GlassContainer>
    </GlassProvider>
  ),
};
