import { render } from '@testing-library/react';
import axe from 'axe-core';
import { expect, test } from 'vitest';
import {
  FluidGlassButton, GlassActionBar, GlassButtonGroup, GlassCheckbox,
  GlassColorPicker, GlassCombobox, GlassCopyButton, GlassDatePicker,
  GlassFileUpload, GlassFloatingActionButton, GlassIconButton,
  GlassLoadingButton, GlassMultiSelect, GlassNumberInput, GlassOtpInput,
  GlassPasswordInput, GlassRadio, GlassRadioGroup, GlassRangeSlider,
  GlassRating, GlassSearchBar, GlassSegmentedControl, GlassSelect,
  GlassSlider, GlassSplitButton, GlassStepper, GlassSwitch, GlassTextInput,
  GlassTextarea, GlassTimePicker, GlassToggleButton,
} from './index';

test('action and form controls expose names, roles and valid ARIA relationships', async () => {
  const { container } = render(<main>
    <GlassActionBar aria-label="Edit" actions={[{ id: 'undo', label: 'Undo' }]} />
    <GlassButtonGroup aria-label="Formatting">
      <GlassToggleButton>Italic</GlassToggleButton>
      <GlassIconButton aria-label="Align left">←</GlassIconButton>
    </GlassButtonGroup>
    <FluidGlassButton>Save</FluidGlassButton>
    <GlassCopyButton value="link" />
    <GlassFloatingActionButton aria-label="Add" icon="+" />
    <GlassLoadingButton loading loadingText="Uploading">Upload</GlassLoadingButton>
    <GlassSegmentedControl aria-label="View" options={[
      { value: 'list', label: 'List' }, { value: 'grid', label: 'Grid' },
    ]} />
    <GlassSplitButton items={[{ id: 'draft', label: 'Draft' }]}>Send</GlassSplitButton>

    <GlassTextInput label="Name" defaultValue="Alex" />
    <GlassPasswordInput label="Password" defaultValue="secret" />
    <GlassSearchBar label="Search docs" />
    <GlassTextarea label="Notes" defaultValue="Hello" />
    <GlassCheckbox label="Accept terms" defaultChecked />
    <GlassRadioGroup label="Theme" defaultValue="dark">
      <GlassRadio value="dark" label="Dark" />
      <GlassRadio value="clear" label="Clear" />
    </GlassRadioGroup>
    <GlassSwitch label="Notifications" defaultChecked />
    <GlassSlider label="Volume" defaultValue={60} showValue formatValue={(v) => `${v}%`} />
    <GlassRangeSlider label="Budget" defaultValue={[20, 80]} />
    <GlassSelect label="Preset" options={[{ value: 'clear', label: 'Clear' }]} />
    <GlassMultiSelect label="Tags" options={[{ value: 'ui', label: 'UI' }]} />
    <GlassCombobox label="Framework" options={[{ value: 'react', label: 'React' }]} />
    <GlassNumberInput label="Count" defaultValue={4} />
    <GlassOtpInput label="Verification code" length={4} />
    <GlassColorPicker label="Tint" defaultValue="#3b82f6" />
    <GlassDatePicker label="Date" defaultValue="2026-12-13" />
    <GlassTimePicker label="Time" defaultValue="09:30" />
    <GlassFileUpload label="Attachment" />
    <GlassRating label="Quality" defaultValue={4} />
    <GlassStepper steps={[{ label: 'Account' }, { label: 'Confirm' }]} activeStep={0} />
  </main>);
  // jsdom has no layout or painted pixels. Check contrast in a browser.
  const { violations } = await axe.run(container, { rules: { 'color-contrast': { enabled: false } } });
  expect(violations.map(({ id, nodes }) => [id, nodes.map(node => node.target)])).toEqual([]);
});
