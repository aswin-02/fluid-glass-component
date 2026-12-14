import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { FluidGlassButton } from '../FluidGlassButton';
import { GlassCopyButton } from '../GlassCopyButton';
import { GlassIconButton } from '../GlassIconButton';
import { GlassActionBar } from './GlassActionBar';

const ShareIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
    <polyline points="16 6 12 2 8 6" />
    <line x1="12" y1="2" x2="12" y2="15" />
  </svg>
);

const TrashIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="3 6 5 6 21 6" />
    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
  </svg>
);

const StarIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
  </svg>
);

const meta = {
  title: 'Components/GlassActionBar',
  component: GlassActionBar,
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: 'select',
      options: ['clear', 'frosted', 'tinted', 'dark'],
    },
    dense: { control: 'boolean' },
  },
  args: {
    variant: 'frosted',
    dense: true,
  },
} satisfies Meta<typeof GlassActionBar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const DeclarativeToolbar: Story = {
  render: (args) => {
    const [starred, setStarred] = useState(false);

    return (
      <GlassActionBar
        {...args}
        actions={[
          {
            id: 'star',
            label: starred ? 'Starred' : 'Star',
            icon: <StarIcon />,
            active: starred,
            onClick: () => setStarred((s) => !s),
          },
          {
            id: 'share',
            label: 'Share',
            icon: <ShareIcon />,
          },
          {
            id: 'delete',
            icon: <TrashIcon />,
            'aria-label': 'Delete selection',
            dividerBefore: true,
          },
        ]}
      />
    );
  },
};

export const ComposedSlots: Story = {
  render: () => (
    <GlassActionBar
      dense
      leading={
        <span style={{ fontSize: 13, fontWeight: 600, paddingInline: 8 }}>
          3 selected
        </span>
      }
      center={
        <>
          <GlassCopyButton size="sm" value="Selected IDs: 101, 104, 109" copiedLabel="Copied">
            Copy IDs
          </GlassCopyButton>
          <GlassIconButton size="sm" aria-label="Share" icon={<ShareIcon />} />
        </>
      }
      trailing={
        <FluidGlassButton size="sm" variant="tinted">
          Export
        </FluidGlassButton>
      }
    />
  ),
};
