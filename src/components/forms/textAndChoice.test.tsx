import { createRef } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { expect, test, vi } from 'vitest';
import { GlassCheckbox } from './GlassCheckbox';
import { GlassPasswordInput } from './GlassPasswordInput';
import { GlassRadio, GlassRadioGroup } from './GlassRadio';
import { GlassSearchBar } from './GlassSearchBar';
import { GlassSwitch } from './GlassSwitch';
import { GlassTextarea } from './GlassTextarea';
import { GlassTextInput } from './GlassTextInput';

test('GlassTextInput supports typing, clear button, error wiring, and ref forwarding', () => {
  const ref = createRef<HTMLInputElement>();
  const onChange = vi.fn();
  const onClear = vi.fn();
  render(
    <GlassTextInput
      ref={ref}
      label="Email"
      defaultValue="alex"
      clearable
      error="Invalid email"
      onChange={onChange}
      onClear={onClear}
    />
  );

  const input = screen.getByRole('textbox', { name: 'Email' }) as HTMLInputElement;
  expect(ref.current).toBe(input);
  expect(input.getAttribute('aria-invalid')).toBe('true');
  expect(screen.getByRole('alert').textContent).toBe('Invalid email');

  fireEvent.click(screen.getByRole('button', { name: 'Clear input' }));
  expect(onClear).toHaveBeenCalledOnce();
  expect(onChange).toHaveBeenLastCalledWith('', expect.anything());
  expect(input.value).toBe('');
});

test('GlassPasswordInput toggles password visibility and renders strength meter', () => {
  const { container } = render(
    <GlassPasswordInput label="Password" defaultValue="StrongPass1!" showStrength />
  );
  const input = screen.getByLabelText('Password') as HTMLInputElement;
  expect(input.type).toBe('password');

  const toggle = screen.getByRole('button', { name: 'Show password' });
  fireEvent.click(toggle);
  expect(input.type).toBe('text');
  expect(screen.getByRole('button', { name: 'Hide password' }).getAttribute('aria-pressed')).toBe('true');

  const meter = container.querySelector('.fg-password__strength');
  expect(meter?.getAttribute('data-strength')).toBe('4');
});

test('GlassSearchBar triggers onSearch on Enter and shows shortcut when empty', () => {
  const onSearch = vi.fn();
  render(<GlassSearchBar shortcut="⌘K" onSearch={onSearch} />);

  expect(screen.getByText('⌘K')).toBeTruthy();
  const box = screen.getByRole('searchbox', { name: 'Search' });
  fireEvent.change(box, { target: { value: 'glass' } });
  expect(screen.queryByText('⌘K')).toBeNull();

  fireEvent.keyDown(box, { key: 'Enter' });
  expect(onSearch).toHaveBeenCalledWith('glass');
});

test('GlassTextarea tracks live character count', () => {
  render(<GlassTextarea label="Notes" defaultValue="Hello" showCount maxLength={50} />);
  const textarea = screen.getByRole('textbox', { name: 'Notes' });
  expect(screen.getByText('5 / 50')).toBeTruthy();
  fireEvent.change(textarea, { target: { value: 'Hello world' } });
  expect(screen.getByText('11 / 50')).toBeTruthy();
});

test('GlassCheckbox handles checked and indeterminate states', () => {
  const onChange = vi.fn();
  const { rerender } = render(
    <GlassCheckbox label="Select all" indeterminate onChange={onChange} />
  );
  const checkbox = screen.getByRole('checkbox', { name: 'Select all' }) as HTMLInputElement;
  expect(checkbox.indeterminate).toBe(true);
  expect(checkbox.getAttribute('aria-checked')).toBe('mixed');

  rerender(<GlassCheckbox label="Select all" indeterminate={false} onChange={onChange} />);
  fireEvent.click(checkbox);
  expect(onChange).toHaveBeenCalledWith(true, expect.anything());
  expect(checkbox.checked).toBe(true);
});

test('GlassRadioGroup manages single selection across GlassRadio items', () => {
  const onChange = vi.fn();
  render(
    <GlassRadioGroup label="Mode" defaultValue="auto" onChange={onChange}>
      <GlassRadio value="auto" label="Auto" />
      <GlassRadio value="css" label="CSS" />
    </GlassRadioGroup>
  );

  const autoRadio = screen.getByRole('radio', { name: 'Auto' }) as HTMLInputElement;
  const cssRadio = screen.getByRole('radio', { name: 'CSS' }) as HTMLInputElement;
  expect(autoRadio.checked).toBe(true);
  expect(cssRadio.checked).toBe(false);

  fireEvent.click(cssRadio);
  expect(onChange).toHaveBeenCalledWith('css');
  expect(cssRadio.checked).toBe(true);
  expect(autoRadio.checked).toBe(false);
});

test('GlassSwitch toggles aria-checked and supports keyboard/click', () => {
  const onChange = vi.fn();
  render(<GlassSwitch label="Wi-Fi" name="wifi" defaultChecked={false} onChange={onChange} />);
  const sw = screen.getByRole('switch', { name: 'Wi-Fi' });
  expect(sw.getAttribute('aria-checked')).toBe('false');

  fireEvent.click(sw);
  expect(sw.getAttribute('aria-checked')).toBe('true');
  expect(onChange).toHaveBeenCalledWith(true);
});
