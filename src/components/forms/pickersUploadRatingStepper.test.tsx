import { fireEvent, render, screen } from '@testing-library/react';
import { expect, test, vi } from 'vitest';
import { GlassColorPicker } from './GlassColorPicker';
import { GlassDatePicker } from './GlassDatePicker';
import { GlassFileUpload } from './GlassFileUpload';
import { GlassRating } from './GlassRating';
import { GlassStepper } from './GlassStepper';
import { GlassTimePicker } from './GlassTimePicker';

test('GlassColorPicker updates color via swatches and hex input', () => {
  const onChange = vi.fn();
  render(<GlassColorPicker label="Accent" defaultValue="#3b82f6" onChange={onChange} />);

  fireEvent.click(screen.getByRole('button', { name: 'Accent' }));
  fireEvent.click(screen.getByRole('button', { name: 'Select color #ef4444' }));
  expect(onChange).toHaveBeenLastCalledWith('#ef4444');

  const hexInput = screen.getByRole('textbox', { name: 'Hex color' });
  fireEvent.change(hexInput, { target: { value: '#10b981' } });
  expect(onChange).toHaveBeenLastCalledWith('#10b981');
});

test('GlassDatePicker selects a calendar day and supports clear', () => {
  const onChange = vi.fn();
  render(
    <GlassDatePicker
      label="Launch"
      defaultValue="2026-12-10"
      onChange={onChange}
    />
  );

  fireEvent.click(screen.getByRole('button', { name: 'Launch' }));
  fireEvent.click(screen.getByRole('button', { name: 'December 15, 2026' }));
  expect(onChange).toHaveBeenCalledWith('2026-12-15');

  fireEvent.click(screen.getByRole('button', { name: 'Clear date' }));
  expect(onChange).toHaveBeenLastCalledWith(undefined);
});

test('GlassDatePicker jumps to an earlier year and month before committing a date', () => {
  const onChange = vi.fn();
  render(
    <GlassDatePicker
      label="Launch"
      defaultValue="2026-12-10"
      minDate="1999-09-10"
      maxDate="2026-12-31"
      onChange={onChange}
    />
  );
  const trigger = screen.getByRole('button', { name: 'Launch' });
  fireEvent.click(trigger);
  fireEvent.click(screen.getByRole('button', { name: 'Choose year, 2026' }));
  expect(screen.getByRole('button', { name: '2026' }).getAttribute('aria-pressed')).toBe('true');
  expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Next years' }).disabled).toBe(true);
  fireEvent.click(screen.getByRole('button', { name: 'Previous years' }));
  expect(screen.queryByRole('button', { name: '1998' })).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: '1999' }));

  expect(screen.getByRole('group', { name: 'Months in 1999' })).toBeTruthy();
  expect(screen.getByRole<HTMLButtonElement>('button', { name: 'August' }).disabled).toBe(true);
  fireEvent.click(screen.getByRole('button', { name: 'September' }));
  expect(screen.getByRole<HTMLButtonElement>('button', { name: 'September 9, 1999' }).disabled).toBe(true);
  expect(trigger.textContent).toBe('Dec 10, 2026');
  expect(onChange).not.toHaveBeenCalled();

  fireEvent.click(screen.getByRole('button', { name: 'September 10, 1999' }));
  expect(onChange).toHaveBeenCalledOnce();
  expect(onChange).toHaveBeenCalledWith('1999-09-10');
  expect(document.activeElement).toBe(trigger);
});

test('GlassDatePicker opens the month chooser directly and restores focus on Escape', () => {
  render(<GlassDatePicker label="Launch" defaultValue="2024-02-10" />);
  const trigger = screen.getByRole('button', { name: 'Launch' });
  fireEvent.click(trigger);
  const monthButton = screen.getByRole('button', { name: 'Choose month, February' });
  fireEvent.click(monthButton);
  const february = screen.getByRole('button', { name: 'February' });
  expect(february.getAttribute('aria-pressed')).toBe('true');
  february.focus();
  fireEvent.keyDown(february, { key: 'Escape' });
  expect(screen.getByRole('grid', { name: 'February 2024' })).toBeTruthy();
  expect(document.activeElement).toBe(monthButton);

  fireEvent.keyDown(monthButton, { key: 'Escape' });
  expect(screen.queryByRole('dialog')).toBeNull();
  expect(document.activeElement).toBe(trigger);
});

test('GlassTimePicker updates hour, minute, and AM/PM', () => {
  const onChange = vi.fn();
  render(
    <GlassTimePicker
      label="Alarm"
      defaultValue="09:00"
      use12Hour
      onChange={onChange}
    />
  );

  fireEvent.click(screen.getByRole('button', { name: 'Alarm' }));
  fireEvent.click(screen.getByRole('button', { name: 'Hour 2' }));
  expect(onChange).toHaveBeenLastCalledWith('02:00');

  fireEvent.click(screen.getByRole('button', { name: 'PM' }));
  expect(onChange).toHaveBeenLastCalledWith('14:00');
});

test('GlassTimePicker scrolls to the selected time and restores focus from Done', () => {
  vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(100);
  vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(30);
  vi.spyOn(HTMLElement.prototype, 'offsetTop', 'get').mockImplementation(function (this: HTMLElement) {
    return this.getAttribute('aria-label') === 'Hour 9' ? 260 : 0;
  });
  render(<GlassTimePicker label="Alarm" defaultValue="09:30:45" showSeconds use12Hour />);
  const trigger = screen.getByRole('button', { name: 'Alarm' });
  fireEvent.click(trigger);

  const hour = screen.getByRole('button', { name: 'Hour 9', pressed: true });
  expect(hour.parentElement?.scrollTop).toBe(225);
  expect(screen.getByRole('button', { name: 'Minute 30', pressed: true })).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Second 45', pressed: true })).toBeTruthy();
  expect(screen.getByRole('button', { name: 'AM', pressed: true })).toBeTruthy();

  fireEvent.click(screen.getByRole('button', { name: 'Done' }));
  expect(screen.queryByRole('dialog')).toBeNull();
  expect(document.activeElement).toBe(trigger);
});

test('GlassFileUpload validates maxSize and removes attached files', () => {
  const onChange = vi.fn();
  const onError = vi.fn();
  const { container } = render(
    <GlassFileUpload
      label="Assets"
      multiple
      maxSize={100}
      onChange={onChange}
      onError={onError}
    />
  );

  const fileInput = container.querySelector('input[type="file"]') as HTMLInputElement;
  expect(fileInput.hidden).toBe(true);
  const openFilePicker = vi.spyOn(fileInput, 'click');
  fireEvent.click(screen.getByRole('button', { name: 'Assets' }));
  expect(openFilePicker).toHaveBeenCalledOnce();

  const small = new File(['ok'], 'icon.png', { type: 'image/png' });
  const large = new File(['x'.repeat(200)], 'huge.png', { type: 'image/png' });

  fireEvent.change(fileInput, { target: { files: [small, large] } });
  expect(onError).toHaveBeenCalledWith(expect.stringContaining('huge.png'));
  expect(onChange).toHaveBeenCalledWith([small]);

  fireEvent.click(screen.getByRole('button', { name: 'Remove icon.png' }));
  expect(onChange).toHaveBeenLastCalledWith([]);
});

test('GlassFileUpload appends accepted files from browsing and dropping to native form data', () => {
  const field = (disabled = false) => (
    <form><GlassFileUpload label="Assets" name="asset" multiple maxSize={4} disabled={disabled} /></form>
  );
  const { container, rerender } = render(field());
  const nativeInput = container.querySelector<HTMLInputElement>('input[type=file]')!;
  const browseFile = new File(['ok'], 'browse.png');
  const dropFile = new File(['ok'], 'drop.png');
  const rejectedFile = new File(['too large'], 'large.png');
  fireEvent.change(nativeInput, { target: { files: [browseFile, rejectedFile] } });
  fireEvent.drop(screen.getByRole('button', { name: 'Assets' }), { dataTransfer: { files: [dropFile] } });

  const submittedFiles = () => {
    const form = container.querySelector('form')!;
    const formData = new FormData(form);
    // jsdom does not emit formdata during FormData construction.
    fireEvent(form, Object.assign(new Event('formdata'), { formData }));
    return formData.getAll('asset');
  };
  expect(submittedFiles()).toEqual([browseFile, dropFile]);
  fireEvent.click(screen.getByRole('button', { name: 'Remove browse.png' }));
  expect(submittedFiles()).toEqual([dropFile]);
  rerender(field(true));
  expect(submittedFiles()).toEqual([]);
});

test('GlassRating supports keyboard increments and half-star precision', () => {
  const onChange = vi.fn();
  render(<GlassRating label="Score" allowHalf defaultValue={3} onChange={onChange} />);

  const slider = screen.getByRole('slider', { name: 'Score' });
  slider.focus();
  fireEvent.keyDown(slider, { key: 'ArrowRight' });
  expect(onChange).toHaveBeenLastCalledWith(3.5);
  expect(slider.getAttribute('aria-valuenow')).toBe('3.5');
});

test('GlassRating clips the fifth star at an initial rating of 4.5 without narrowing it', () => {
  const { container } = render(<GlassRating label="Quality" defaultValue={4.5} allowHalf />);
  const fills = container.querySelectorAll<HTMLElement>('.fg-rating__star-fill');
  expect(fills).toHaveLength(5);
  expect(fills[3].style.clipPath).toBe('inset(0 0% 0 0)');
  expect(fills[4].style.clipPath).toBe('inset(0 50% 0 0)');
  expect(fills[4].style.width).toBe('');

  fireEvent.keyDown(screen.getByRole('slider', { name: 'Quality' }), { key: 'ArrowRight' });
  expect(fills[4].style.clipPath).toBe('inset(0 0% 0 0)');
});

test.each(['defaultValue', 'value'] as const)(
  'GlassRating rounds fractional %s by default and when half stars are disabled',
  (valueProp) => {
    const props = { [valueProp]: 4.5 };
    const onChange = vi.fn();
    const { container, rerender } = render(
      <GlassRating {...props} name="quality" onChange={onChange} />
    );
    const slider = screen.getByRole('slider');
    const lastFill = container.querySelectorAll<HTMLElement>('.fg-rating__star-fill')[4];
    const input = container.querySelector<HTMLInputElement>('input[name="quality"]')!;
    expect(slider.getAttribute('aria-valuenow')).toBe('5');
    expect(lastFill.style.clipPath).toBe('inset(0 0% 0 0)');
    expect(input.value).toBe('5');
    expect(onChange).not.toHaveBeenCalled();

    rerender(<GlassRating {...props} name="quality" onChange={onChange} allowHalf />);
    expect(slider.getAttribute('aria-valuenow')).toBe('4.5');
    expect(lastFill.style.clipPath).toBe('inset(0 50% 0 0)');
    rerender(<GlassRating {...props} name="quality" onChange={onChange} allowHalf={false} />);
    expect(lastFill.style.clipPath).toBe('inset(0 0% 0 0)');

    fireEvent.keyDown(slider, { key: 'ArrowLeft' });
    expect(onChange).toHaveBeenCalledOnce();
    expect(onChange).toHaveBeenCalledWith(4);
  }
);

test('GlassStepper enforces linear progression and marks active step', () => {
  const onStepChange = vi.fn();
  render(
    <GlassStepper
      activeStep={0}
      linear
      onStepChange={onStepChange}
      steps={[
        { label: 'Step 1' },
        { label: 'Step 2' },
        { label: 'Step 3' },
      ]}
    />
  );

  const step1 = screen.getByRole('button', { name: /Step 1/ });
  const step2 = screen.getByRole('button', { name: /Step 2/ });
  const step3 = screen.getByRole('button', { name: /Step 3/ }) as HTMLButtonElement;

  expect(step1.getAttribute('aria-current')).toBe('step');
  expect(step3.disabled).toBe(true);

  fireEvent.click(step2);
  expect(onStepChange).toHaveBeenCalledWith(1);
});
