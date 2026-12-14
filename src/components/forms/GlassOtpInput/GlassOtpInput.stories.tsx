import type { Meta, StoryObj } from '@storybook/react-vite';
import { GlassOtpInput } from './GlassOtpInput';

const meta = {
  title: 'Form Controls/GlassOtpInput',
  component: GlassOtpInput,
  tags: ['autodocs'],
  args: {
    label: 'Verification code',
    helperText: 'Enter the 6-digit code sent to your device',
    length: 6,
    defaultValue: '482',
  },
} satisfies Meta<typeof GlassOtpInput>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
