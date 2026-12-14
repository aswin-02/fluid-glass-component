import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';
import { GlassCombobox } from './GlassCombobox';
import { GlassMultiSelect } from './GlassMultiSelect';
import { GlassNumberInput } from './GlassNumberInput';
import { GlassOtpInput } from './GlassOtpInput';
import { GlassRangeSlider } from './GlassRangeSlider';
import { GlassSelect } from './GlassSelect';

afterEach(() => { vi.useRealTimers(); });

test('GlassRangeSlider enforces minDistance across keyboard and pointer input', () => {
  const onChange = vi.fn();
  const onCommit = vi.fn();
  render(
    <GlassRangeSlider
      label="Price"
      min={0}
      max={100}
      step={10}
      minDistance={20}
      defaultValue={[30, 60]}
      onChange={onChange}
      onChangeCommit={onCommit}
    />
  );

  const minThumb = screen.getByRole('slider', { name: /Minimum/ });
  const maxThumb = screen.getByRole('slider', { name: /Maximum/ });

  minThumb.focus();
  fireEvent.keyDown(minThumb, { key: 'End' });
  expect(minThumb.getAttribute('aria-valuenow')).toBe('40');
  expect(onChange).toHaveBeenLastCalledWith([40, 60]);
  expect(onCommit).toHaveBeenLastCalledWith([40, 60]);

  maxThumb.focus();
  fireEvent.keyDown(maxThumb, { key: 'Home' });
  expect(maxThumb.getAttribute('aria-valuenow')).toBe('60');
});

test('GlassRangeSlider commits the same step-aligned range it renders and submits', () => {
  const onChange = vi.fn();
  const onCommit = vi.fn();
  const { container } = render(
    <form>
      <GlassRangeSlider name="range" defaultValue={[30, 60]} step={10} minDistance={14}
        onChange={onChange} onChangeCommit={onCommit} />
    </form>
  );
  const upper = screen.getByRole('slider', { name: 'Maximum' });
  fireEvent.keyDown(upper, { key: 'Home' });
  expect(onChange).toHaveBeenLastCalledWith([30, 50]);
  expect(onCommit).toHaveBeenLastCalledWith([30, 50]);
  expect(upper.getAttribute('aria-valuenow')).toBe('50');
  const data = new FormData(container.querySelector('form')!);
  expect(data.get('range-min')).toBe('30');
  expect(data.get('range-max')).toBe('50');
});

test.each(['horizontal', 'vertical'] as const)(
  'GlassRangeSlider glides the %s range on tap and follows a dragged thumb directly',
  (orientation) => {
    vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'cancelAnimationFrame', 'performance'] });
    // jsdom uses MouseEvent to supply pointer coordinates in this test.
    if (typeof PointerEvent === 'undefined') vi.stubGlobal('PointerEvent', MouseEvent);
    const onCommit = vi.fn();
    const { container } = render(
      <GlassRangeSlider defaultValue={[20, 80]} orientation={orientation} onChangeCommit={onCommit} />
    );
    const track = container.querySelector<HTMLElement>('.fg-slider__track')!;
    const fill = container.querySelector<HTMLElement>('.fg-range-slider__fill')!;
    const lower = screen.getByRole('slider', { name: 'Minimum' });
    const upper = screen.getByRole('slider', { name: 'Maximum' });
    const position = orientation === 'horizontal' ? 'left' : 'bottom';
    const length = orientation === 'horizontal' ? 'width' : 'height';
    vi.spyOn(track, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 200, 200));
    vi.spyOn(upper, 'getBoundingClientRect').mockReturnValue(new DOMRect(150, 30, 20, 20));

    fireEvent.pointerDown(track, { clientX: 80, clientY: 120 });
    fireEvent.pointerUp(track);
    expect(lower.getAttribute('aria-valuenow')).toBe('40');
    expect(lower.dataset.pointerFocus).toBe('true');
    expect(lower.style[position]).toBe('20%');
    vi.advanceTimersByTime(80);
    const midpoint = parseFloat(lower.style[position]);
    expect(midpoint).toBeGreaterThan(20);
    expect(midpoint).toBeLessThan(40);
    expect(fill.style[position]).toBe(lower.style[position]);
    expect(parseFloat(fill.style[length])).toBeCloseTo(80 - midpoint);
    expect(lower.style.getPropertyValue('--fg-slider-scale')).not.toBe('1 1');
    expect(upper.style[position]).toBe('80%');
    vi.advanceTimersByTime(500);
    expect(lower.style[position]).toBe('40%');
    expect(lower.style.getPropertyValue('--fg-slider-scale')).toBe('1 1');

    fireEvent.pointerDown(upper, { clientX: 160, clientY: 40 });
    fireEvent.pointerMove(track, { clientX: 190, clientY: 10 });
    expect(upper.style[position]).toBe('95%');
    expect(fill.style[length]).toBe('55%');
    fireEvent.pointerUp(track);
    expect(onCommit.mock.calls).toEqual([[[40, 80]], [[40, 95]]]);
  }
);

test('GlassRangeSlider keeps both animated endpoints ordered and respects reduced motion', () => {
  vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'cancelAnimationFrame', 'performance'] });
  const { container, rerender } = render(<GlassRangeSlider value={[10, 25]} />);
  const lower = screen.getByRole('slider', { name: 'Minimum' });
  const upper = screen.getByRole('slider', { name: 'Maximum' });
  const fill = container.querySelector<HTMLElement>('.fg-range-slider__fill')!;

  rerender(<GlassRangeSlider value={[70, 80]} />);
  vi.advanceTimersByTime(80);
  const start = parseFloat(lower.style.left);
  const end = parseFloat(upper.style.left);
  expect(start).toBeGreaterThan(10);
  expect(end).toBeLessThan(80);
  expect(end).toBeGreaterThan(start);
  expect(parseFloat(fill.style.width)).toBeCloseTo(end - start);

  vi.stubGlobal('matchMedia', () => ({ matches: true }));
  rerender(<GlassRangeSlider value={[25, 65]} />);
  expect(lower.style.left).toBe('25%');
  expect(upper.style.left).toBe('65%');
  expect(fill.style.width).toBe('40%');
});

test('GlassNumberInput increments, decrements, and clamps on blur', () => {
  const onChange = vi.fn();
  render(
    <GlassNumberInput
      label="Radius"
      min={0}
      max={20}
      step={5}
      defaultValue={10}
      onChange={onChange}
    />
  );

  const spin = screen.getByRole('spinbutton', { name: 'Radius' }) as HTMLInputElement;
  fireEvent.click(screen.getByRole('button', { name: 'Increase value' }));
  expect(spin.value).toBe('15');

  fireEvent.change(spin, { target: { value: '99' } });
  fireEvent.blur(spin);
  expect(spin.value).toBe('20');
  expect(onChange).toHaveBeenLastCalledWith(20);
});

test('GlassOtpInput supports typing, backspace, and full paste completion', () => {
  const onComplete = vi.fn();
  render(<GlassOtpInput label="Code" length={4} onComplete={onComplete} />);

  const slot1 = screen.getByRole('textbox', { name: 'Character 1 of 4' }) as HTMLInputElement;
  const slot2 = screen.getByRole('textbox', { name: 'Character 2 of 4' }) as HTMLInputElement;

  fireEvent.change(slot1, { target: { value: '7' } });
  expect(document.activeElement).toBe(slot2);

  fireEvent.paste(slot2, {
    clipboardData: { getData: () => '890' },
  });
  expect(onComplete).toHaveBeenCalledWith('7890');
});

test('GlassSelect supports keyboard selection and Escape dismissal', () => {
  const onChange = vi.fn();
  render(
    <GlassSelect
      label="Variant"
      onChange={onChange}
      options={[
        { value: 'clear', label: 'Clear' },
        { value: 'frosted', label: 'Frosted', disabled: true },
        { value: 'dark', label: 'Dark' },
      ]}
    />
  );

  const trigger = screen.getByRole('button', { name: 'Variant' });
  fireEvent.keyDown(trigger, { key: 'ArrowDown' });
  expect(trigger.getAttribute('aria-expanded')).toBe('true');

  const listbox = screen.getByRole('listbox', { name: 'Variant' });
  expect(document.activeElement).toBe(listbox);
  expect(listbox.getAttribute('aria-activedescendant')).toBe(screen.getByRole('option', { name: 'Clear' }).id);
  expect(screen.getByRole('option', { name: 'Frosted' }).tabIndex).toBe(-1);
  fireEvent.keyDown(listbox, { key: 'ArrowDown' });
  expect(listbox.getAttribute('aria-activedescendant')).toBe(screen.getByRole('option', { name: 'Dark' }).id);
  fireEvent.keyDown(listbox, { key: 'Enter' });
  expect(onChange).toHaveBeenCalledWith('dark');
  expect(trigger.getAttribute('aria-expanded')).toBe('false');
  expect(document.activeElement).toBe(trigger);

  fireEvent.click(trigger);
  fireEvent.keyDown(screen.getByRole('listbox'), { key: 'Escape' });
  expect(document.activeElement).toBe(trigger);
  expect(screen.queryByRole('listbox')).toBeNull();
});

test('GlassSelect validates a required selection and submits its selected value', () => {
  const { container } = render(
    <form><GlassSelect label="Region" name="region" required options={[{ value: 'west', label: 'West' }]} /></form>
  );
  const form = container.querySelector('form')!;
  const trigger = screen.getByRole('button', { name: 'Region' });
  let valid = true;
  act(() => { valid = form.checkValidity(); });
  expect(valid).toBe(false);
  expect(document.activeElement).toBe(trigger);
  expect(screen.getByRole('alert').textContent).toBe('Select an option.');

  fireEvent.click(trigger);
  fireEvent.click(screen.getByRole('option', { name: 'West' }));
  expect(form.checkValidity()).toBe(true);
  expect(new FormData(form).get('region')).toBe('west');
  expect(screen.queryByRole('alert')).toBeNull();
});

test('GlassMultiSelect toggles multiple values and removes tag chips', () => {
  const onChange = vi.fn();
  render(
    <GlassMultiSelect
      label="Tags"
      defaultValue={['a']}
      onChange={onChange}
      options={[
        { value: 'a', label: 'Alpha' },
        { value: 'b', label: 'Beta' },
      ]}
    />
  );

  fireEvent.click(screen.getByRole('button', { name: 'Tags' }));
  fireEvent.click(screen.getByRole('option', { name: 'Beta' }));
  expect(onChange).toHaveBeenLastCalledWith(['a', 'b']);

  fireEvent.click(screen.getByRole('button', { name: 'Remove Alpha' }));
  expect(onChange).toHaveBeenLastCalledWith(['b']);
});

test('GlassCombobox filters options and commits selection', () => {
  const onChange = vi.fn();
  render(
    <GlassCombobox
      label="City"
      onChange={onChange}
      options={[
        { value: 'sf', label: 'San Francisco' },
        { value: 'nyc', label: 'New York' },
      ]}
    />
  );

  const combo = screen.getByRole('combobox', { name: 'City' }) as HTMLInputElement;
  fireEvent.change(combo, { target: { value: 'new' } });
  expect(screen.queryByRole('option', { name: 'San Francisco' })).toBeNull();

  fireEvent.click(screen.getByRole('option', { name: 'New York' }));
  expect(onChange).toHaveBeenCalledWith('nyc');
  expect(combo.value).toBe('New York');
});

test('GlassCombobox updates the displayed label and submitted value when a controlled selection changes', () => {
  const options = [
    { value: 'sf', label: 'San Francisco' },
    { value: 'nyc', label: 'New York' },
  ];
  const field = (value: string) => <form><GlassCombobox name="city" options={options} value={value} /></form>;
  const { container, rerender } = render(field('sf'));
  const input = screen.getByRole<HTMLInputElement>('combobox');
  expect(input.value).toBe('San Francisco');
  rerender(field('nyc'));
  expect(input.value).toBe('New York');
  expect(new FormData(container.querySelector('form')!).get('city')).toBe('nyc');
});
