import type { Meta, StoryObj } from '@storybook/react-vite';
import { GlassMultiSelect } from './GlassMultiSelect';

const meta = {
  title: 'Form Controls/GlassMultiSelect',
  component: GlassMultiSelect,
  tags: ['autodocs'],
  parameters: {
    stageJustify: 'flex-start',
  },
  args: {
    label: 'Capabilities',
    defaultValue: ['webgl', 'a11y'],
    options: [
      { value: 'webgl', label: 'WebGL Refraction' },
      { value: 'css', label: 'CSS Fallback' },
      { value: 'a11y', label: 'ARIA Accessible' },
      { value: 'spring', label: 'Spring Physics' },
      { value: 'ssr', label: 'SSR Safe' },
    ],
  },
} satisfies Meta<typeof GlassMultiSelect>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <div style={{ width: 340, maxWidth: '100%' }}>
      <GlassMultiSelect {...args} />
    </div>
  ),
};
