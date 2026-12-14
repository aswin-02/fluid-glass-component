import { useEffect, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { GlassLoadingButton } from './GlassLoadingButton';

const meta = {
  title: 'Components/GlassLoadingButton',
  component: GlassLoadingButton,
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
    spinnerPosition: {
      control: 'select',
      options: ['start', 'end', 'center'],
    },
  },
  args: {
    children: 'Deploy Build',
    loading: true,
    spinnerPosition: 'start',
    variant: 'tinted',
    hoverOverlay: true,
    clickAnimation: true,
  },
} satisfies Meta<typeof GlassLoadingButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const SpinnerPositions: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
      <GlassLoadingButton loading spinnerPosition="start" loadingText="Saving...">
        Save Changes
      </GlassLoadingButton>
      <GlassLoadingButton loading spinnerPosition="end" loadingText="Syncing...">
        Sync Cloud
      </GlassLoadingButton>
      <GlassLoadingButton loading spinnerPosition="center" variant="frosted">
        Submit Order
      </GlassLoadingButton>
    </div>
  ),
};

export const InteractiveAsync: Story = {
  render: () => {
    const [loading, setLoading] = useState(false);

    useEffect(() => {
      if (!loading) return;
      const timer = window.setTimeout(() => setLoading(false), 1800);
      return () => window.clearTimeout(timer);
    }, [loading]);

    return (
      <GlassLoadingButton
        loading={loading}
        loadingText="Publishing..."
        onClick={() => setLoading(true)}
      >
        Publish Release
      </GlassLoadingButton>
    );
  },
};
