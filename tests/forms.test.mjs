import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import {
  GlassCheckbox, GlassColorPicker, GlassCombobox, GlassDatePicker,
  GlassFileUpload, GlassMultiSelect, GlassNumberInput, GlassOtpInput,
  GlassPasswordInput, GlassRadio, GlassRadioGroup, GlassRangeSlider,
  GlassRating, GlassSearchBar, GlassSelect, GlassStepper, GlassSwitch,
  GlassTextInput, GlassTextarea, GlassTimePicker,
} from 'fluid-glass-component';

test('all form controls render safely on the server', () => {
  const html = renderToString(
    createElement('form', null,
      createElement(GlassTextInput, { label: 'Name', defaultValue: 'Alex' }),
      createElement(GlassPasswordInput, { label: 'Pass', showStrength: true }),
      createElement(GlassSearchBar, { shortcut: '⌘K' }),
      createElement(GlassTextarea, { label: 'Bio', showCount: true }),
      createElement(GlassCheckbox, { label: 'Agree', defaultChecked: true }),
      createElement(GlassRadioGroup, { label: 'Mode', defaultValue: 'a' },
        createElement(GlassRadio, { value: 'a', label: 'A' })
      ),
      createElement(GlassSwitch, { label: 'Sync', defaultChecked: true }),
      createElement(GlassRangeSlider, { label: 'Range', defaultValue: [10, 90] }),
      createElement(GlassSelect, { label: 'Pick', options: [{ value: 'x', label: 'X' }] }),
      createElement(GlassMultiSelect, { label: 'Tags', options: [{ value: 't', label: 'T' }] }),
      createElement(GlassCombobox, { label: 'Find', options: [{ value: 'f', label: 'F' }] }),
      createElement(GlassNumberInput, { label: 'Qty', defaultValue: 2 }),
      createElement(GlassOtpInput, { label: 'Code', length: 4 }),
      createElement(GlassColorPicker, { label: 'Hue', defaultValue: '#3b82f6' }),
      createElement(GlassDatePicker, { label: 'Day', defaultValue: '2026-12-13' }),
      createElement(GlassTimePicker, { label: 'Time', defaultValue: '09:30' }),
      createElement(GlassFileUpload, { label: 'File' }),
      createElement(GlassRating, { label: 'Stars', defaultValue: 4 }),
      createElement(GlassStepper, { steps: [{ label: 'One' }, { label: 'Two' }] })
    )
  );
  assert.match(html, /role="switch"/);
  assert.match(html, /role="radiogroup"/);
  assert.match(html, /aria-current="step"/);
});
