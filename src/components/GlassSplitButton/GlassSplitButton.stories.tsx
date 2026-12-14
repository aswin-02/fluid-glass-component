import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { GlassSplitButton } from './GlassSplitButton';

const SendIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="m22 2-7 20-4-9-9-4Z" />
    <path d="M22 2 11 13" />
  </svg>
);

const meta = {
  title: 'Components/GlassSplitButton',
  component: GlassSplitButton,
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
    children: 'Deploy',
    variant: 'clear',
    size: 'md',
    leftIcon: <SendIcon />,
  },
} satisfies Meta<typeof GlassSplitButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => {
    const [lastAction, setLastAction] = useState('Deploy now');

    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, minHeight: 220 }}>
        <GlassSplitButton
          {...args}
          onClick={() => setLastAction('Primary: Deploy now')}
          items={[
            {
              id: 'staging',
              label: 'Deploy to Staging',
              description: 'Preview build before production',
              onSelect: () => setLastAction('Selected: Deploy to Staging'),
            },
            {
              id: 'schedule',
              label: 'Schedule Release',
              onSelect: () => setLastAction('Selected: Schedule Release'),
            },
            {
              id: 'rollback',
              label: 'Rollback Previous',
              danger: true,
              onSelect: () => setLastAction('Selected: Rollback Previous'),
            },
          ]}
        />
        <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.75)' }}>
          {lastAction}
        </span>
      </div>
    );
  },
};
