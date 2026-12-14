import { fireEvent, render, screen } from '@testing-library/react';
import { expect, test, vi } from 'vitest';
import { GlassCopyButton, GlassSegmentedControl, GlassSplitButton, GlassToggleButton } from './index';

test('toggles its own state and respects a controlled value', () => {
  const change = vi.fn();
  const { rerender } = render(<GlassToggleButton onPressedChange={change}>Bold</GlassToggleButton>);
  const button = screen.getByRole('button', { name: 'Bold', pressed: false });
  fireEvent.click(button);
  expect(change).toHaveBeenCalledWith(true);
  expect(button.getAttribute('aria-pressed')).toBe('true');
  rerender(<GlassToggleButton pressed onPressedChange={change}>Bold</GlassToggleButton>);
  fireEvent.click(button);
  expect(change).toHaveBeenLastCalledWith(false);
  expect(button.getAttribute('aria-pressed')).toBe('true');
});

test('arrow keys skip disabled choices and wrap focus and selection together', () => {
  const change = vi.fn();
  render(<GlassSegmentedControl onChange={change} options={[
    { value: 'day', label: 'Day' },
    { value: 'week', label: 'Week', disabled: true },
    { value: 'month', label: 'Month' },
  ]} />);
  const day = screen.getByRole('radio', { name: 'Day', checked: true });
  day.focus();
  fireEvent.keyDown(day, { key: 'ArrowRight' });
  const month = screen.getByRole('radio', { name: 'Month', checked: true });
  expect(document.activeElement).toBe(month);
  expect(day.tabIndex).toBe(-1);
  expect(month.tabIndex).toBe(0);
  fireEvent.keyDown(month, { key: 'ArrowRight' });
  expect(document.activeElement).toBe(day);
  expect(change.mock.calls).toEqual([['month'], ['day']]);
});

test('Escape dismisses the split menu and restores trigger focus', () => {
  render(<GlassSplitButton items={[{ id: 'draft', label: 'Draft' }]}>Send</GlassSplitButton>);
  const trigger = screen.getByRole('button', { expanded: false });
  fireEvent.click(trigger);
  expect(trigger.getAttribute('aria-expanded')).toBe('true');
  const item = screen.getByRole('menuitem', { name: 'Draft' });
  item.focus();
  fireEvent.keyDown(item, { key: 'Escape' });
  expect(screen.queryByRole('menu')).toBeNull();
  expect(document.activeElement).toBe(trigger);
});

test('copy announces success only after writing the current value', async () => {
  const writeText = vi.fn().mockResolvedValue(undefined);
  vi.stubGlobal('navigator', { clipboard: { writeText } });
  render(<GlassCopyButton value={() => 'invite'} />);
  fireEvent.click(screen.getByRole('button', { name: 'Copy to clipboard' }));
  await screen.findByRole('button', { name: 'Copied to clipboard' });
  expect(writeText).toHaveBeenCalledWith('invite');
});

test('clipboard rejection reports failure without claiming success', async () => {
  const error = new Error('denied');
  const failed = vi.fn();
  vi.stubGlobal('navigator', { clipboard: { writeText: vi.fn().mockRejectedValue(error) } });
  render(<GlassCopyButton value="link" onCopyError={failed} />);
  const button = screen.getByRole('button');
  fireEvent.click(button);
  await vi.waitFor(() => expect(failed).toHaveBeenCalledWith(error));
  expect(button.getAttribute('data-copied')).toBe('false');
});

test('keeps one enabled tab stop when the selected option disappears or becomes disabled', () => {
  const day = { value: 'day', label: 'Day' };
  const week = { value: 'week', label: 'Week' };
  const { rerender } = render(<GlassSegmentedControl options={[day, week]} />);
  rerender(<GlassSegmentedControl options={[week]} />);
  expect(screen.getByRole('radio').tabIndex).toBe(0);
  rerender(<GlassSegmentedControl value="day" options={[{ ...day, disabled: true }, week]} />);
  expect(screen.getAllByRole('radio').map(el => el.tabIndex)).toEqual([-1, 0]);
  rerender(<GlassSegmentedControl value="" options={[day, { ...week, value: '' }]} />);
  expect(screen.getAllByRole('radio').map(el => el.tabIndex)).toEqual([-1, 0]);
});

test.each([['ArrowDown', 'Draft'], ['ArrowUp', 'Schedule'], ['click', 'Draft']])(
  '%s opens the split menu and focuses %s', (key, name) => {
    render(<GlassSplitButton items={[
      { id: 'disabled', label: 'Disabled', disabled: true },
      { id: 'draft', label: 'Draft' },
      { id: 'schedule', label: 'Schedule' },
    ]}>Send</GlassSplitButton>);
    const trigger = screen.getByRole('button', { expanded: false });
    trigger.focus();
    if (key === 'click') fireEvent.click(trigger);
    else fireEvent.keyDown(trigger, { key });
    const item = screen.getByRole('menuitem', { name });
    expect(document.activeElement).toBe(item);
    fireEvent.click(item);
    expect(document.activeElement).toBe(trigger);
  }
);

test('uses visible copy labels before and after success unless explicitly named', async () => {
  vi.stubGlobal('navigator', { clipboard: { writeText: vi.fn().mockResolvedValue(undefined) } });
  const { rerender } = render(<GlassCopyButton value="url" copiedLabel="Link copied">Copy link</GlassCopyButton>);
  fireEvent.click(screen.getByRole('button', { name: 'Copy link' }));
  await screen.findByRole('button', { name: 'Link copied' });
  rerender(<GlassCopyButton value="url" aria-label="Copy invite">Copy</GlassCopyButton>);
  screen.getByRole('button', { name: 'Copy invite' });
});
