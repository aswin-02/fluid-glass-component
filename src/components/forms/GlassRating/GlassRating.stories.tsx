import type { Meta, StoryObj } from '@storybook/react-vite';
import { GlassRating } from './GlassRating';

const meta = {
  title: 'Form Controls/GlassRating',
  component: GlassRating,
  tags: ['autodocs'],
  args: {
    label: 'Component quality',
    defaultValue: 4,
    allowHalf: false,
    max: 5,
  },
} satisfies Meta<typeof GlassRating>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
