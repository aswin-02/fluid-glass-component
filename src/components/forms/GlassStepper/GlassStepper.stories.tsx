import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { GlassPanel } from '../../../foundations';
import { GlassStepper } from './GlassStepper';

const meta = {
  title: 'Form Controls/GlassStepper',
  component: GlassStepper,
  tags: ['autodocs'],
  args: {
    steps: [
      { label: 'Account', description: 'Profile details' },
      { label: 'Security', description: '2FA & recovery' },
      { label: 'Confirm', description: 'Review setup' },
    ],
  },
} satisfies Meta<typeof GlassStepper>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => {
    const [step, setStep] = useState(1);
    return (
      <GlassPanel variant="frosted" padding="lg" style={{ width: 520, maxWidth: '100%' }}>
        <GlassStepper
          {...args}
          activeStep={step}
          onStepChange={setStep}
        />
      </GlassPanel>
    );
  },
};
