import type { Meta, StoryObj } from '@storybook/react-vite';
import { GlassFileUpload } from './GlassFileUpload';

const meta = {
  title: 'Form Controls/GlassFileUpload',
  component: GlassFileUpload,
  tags: ['autodocs'],
  args: {
    label: 'Backdrop texture',
    accept: 'image/*',
    hintText: 'PNG, JPG or WebP up to 10 MB',
    multiple: true,
  },
} satisfies Meta<typeof GlassFileUpload>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <div style={{ width: 380, maxWidth: '100%' }}>
      <GlassFileUpload {...args} />
    </div>
  ),
};
