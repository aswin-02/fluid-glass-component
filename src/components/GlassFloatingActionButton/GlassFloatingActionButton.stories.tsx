import type { Meta, StoryObj } from '@storybook/react-vite';
import { GlassFloatingActionButton } from './GlassFloatingActionButton';

const PlusIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
    <path d="M12 5v14M5 12h14" />
  </svg>
);

const SparkIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2l2.2 6.8L21 11l-6.8 2.2L12 20l-2.2-6.8L3 11l6.8-2.2L12 2z" />
  </svg>
);

const meta = {
  title: 'Components/GlassFloatingActionButton',
  component: GlassFloatingActionButton,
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
    'aria-label': 'Create item',
    variant: 'frosted',
    size: 'md',
    position: 'inline',
  },
} satisfies Meta<typeof GlassFloatingActionButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => <GlassFloatingActionButton {...args} icon={<PlusIcon />} />,
};

export const SizesAndExtended: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}>
      <GlassFloatingActionButton size="sm" aria-label="Add small" icon={<PlusIcon />} />
      <GlassFloatingActionButton size="md" aria-label="Add medium" icon={<PlusIcon />} />
      <GlassFloatingActionButton size="lg" aria-label="Add large" icon={<PlusIcon />} />
      <GlassFloatingActionButton
        variant="tinted"
        icon={<SparkIcon />}
        label="New Compose"
      />
    </div>
  ),
};
