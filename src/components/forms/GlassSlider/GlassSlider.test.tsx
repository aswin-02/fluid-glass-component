import { createRef } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { GlassSlider } from './GlassSlider';

test('renders with label, formatted readout, ref forwarding, and snaps decimal steps', () => {
  const ref = createRef<HTMLDivElement>();
  const { container } = render(
    <GlassSlider
      ref={ref}
      label="Exposure"
      name="exposure"
      min={0}
      max={1}
      step={0.1}
      defaultValue={0.30000000000000004}
      showValue
      formatValue={(v) => `${Math.round(v * 100)}%`}
    />
  );

  const slider = screen.getByRole('slider', { name: 'Exposure' });
  expect(ref.current).toBeInstanceOf(HTMLDivElement);
  expect(slider.getAttribute('aria-valuemin')).toBe('0');
  expect(slider.getAttribute('aria-valuemax')).toBe('1');
  expect(slider.getAttribute('aria-valuenow')).toBe('0.3');
  expect(slider.getAttribute('aria-valuetext')).toBe('30%');
  expect(container.textContent).toContain('30%');

  const hidden = container.querySelector('input[type="hidden"][name="exposure"]') as HTMLInputElement;
  expect(hidden.value).toBe('0.3');
});

test('supports keyboard navigation across arrows, PageUp/PageDown, Home, and End', () => {
  const onChange = vi.fn();
  const onChangeCommit = vi.fn();
  render(
    <GlassSlider
      aria-label="Brightness"
      min={10}
      max={100}
      step={5}
      defaultValue={50}
      onChange={onChange}
      onChangeCommit={onChangeCommit}
    />
  );

  const slider = screen.getByRole('slider', { name: 'Brightness' });
  slider.focus();

  fireEvent.keyDown(slider, { key: 'ArrowRight' });
  expect(slider.getAttribute('aria-valuenow')).toBe('55');

  fireEvent.keyDown(slider, { key: 'ArrowLeft' });
  expect(slider.getAttribute('aria-valuenow')).toBe('50');

  fireEvent.keyDown(slider, { key: 'PageUp' });
  expect(slider.getAttribute('aria-valuenow')).toBe('60');

  fireEvent.keyDown(slider, { key: 'End' });
  expect(slider.getAttribute('aria-valuenow')).toBe('100');

  fireEvent.keyDown(slider, { key: 'Home' });
  expect(slider.getAttribute('aria-valuenow')).toBe('10');

  expect(onChange.mock.calls).toEqual([[55], [50], [60], [100], [10]]);
  expect(onChangeCommit.mock.calls).toEqual([[55], [50], [60], [100], [10]]);
});

beforeEach(() => {
  // jsdom lacks PointerEvent, so fireEvent.pointer* drops clientX/clientY unless polyfilled.
  if (typeof globalThis.PointerEvent === 'undefined') {
    class JsdomPointerEvent extends MouseEvent {
      readonly pointerId: number;
      readonly pointerType: string;
      constructor(type: string, params: PointerEventInit = {}) {
        super(type, params);
        this.pointerId = params.pointerId ?? 1;
        this.pointerType = params.pointerType ?? 'mouse';
      }
    }
    vi.stubGlobal('PointerEvent', JsdomPointerEvent);
  }
});

afterEach(() => { vi.useRealTimers(); });

test('handles pointer dragging on horizontal and vertical tracks and respects controlled values', () => {
  const onChange = vi.fn();
  const onChangeCommit = vi.fn();
  const { container, rerender } = render(
    <GlassSlider
      aria-label="Volume"
      min={0}
      max={100}
      step={10}
      defaultValue={20}
      onChange={onChange}
      onChangeCommit={onChangeCommit}
    />
  );

  const root = container.firstElementChild as HTMLElement;
  const track = container.querySelector('.fg-slider__track') as HTMLElement;
  vi.spyOn(track, 'getBoundingClientRect').mockReturnValue({
    left: 100,
    top: 20,
    width: 200,
    height: 10,
    right: 300,
    bottom: 30,
    x: 100,
    y: 20,
    toJSON: () => ({}),
  });

  fireEvent.pointerDown(track, { clientX: 200, clientY: 25, button: 0 });
  expect(root.getAttribute('data-dragging')).toBe('true');
  expect(onChange).toHaveBeenLastCalledWith(50);

  fireEvent.pointerMove(track, { clientX: 260, clientY: 25 });
  expect(onChange).toHaveBeenLastCalledWith(80);

  fireEvent.pointerUp(track, { clientX: 260, clientY: 25 });
  expect(root.getAttribute('data-dragging')).toBe('false');
  expect(onChangeCommit).toHaveBeenCalledWith(80);

  // Controlled vertical slider
  onChange.mockClear();
  onChangeCommit.mockClear();
  rerender(
    <GlassSlider
      aria-label="Volume"
      orientation="vertical"
      value={25}
      onChange={onChange}
      onChangeCommit={onChangeCommit}
    />
  );
  const verticalTrack = container.querySelector('.fg-slider__track') as HTMLElement;
  vi.spyOn(verticalTrack, 'getBoundingClientRect').mockReturnValue({
    left: 20,
    top: 100,
    width: 10,
    height: 200,
    right: 30,
    bottom: 300,
    x: 20,
    y: 100,
    toJSON: () => ({}),
  });

  fireEvent.pointerDown(verticalTrack, { clientX: 25, clientY: 150, button: 0 });
  fireEvent.pointerUp(verticalTrack, { clientX: 25, clientY: 150 });
  expect(onChange).toHaveBeenCalledWith(75);
  expect(onChangeCommit).toHaveBeenCalledWith(75);
  expect(screen.getByRole('slider').getAttribute('aria-valuenow')).toBe('25');
});

test('disabled state blocks pointer and keyboard updates', () => {
  const onChange = vi.fn();
  const { container } = render(
    <GlassSlider aria-label="Locked" defaultValue={40} disabled onChange={onChange} />
  );
  const slider = screen.getByRole('slider', { name: 'Locked' });
  const track = container.querySelector('.fg-slider__track') as HTMLElement;

  expect(slider.getAttribute('aria-disabled')).toBe('true');
  expect(slider.tabIndex).toBe(-1);

  fireEvent.keyDown(slider, { key: 'ArrowRight' });
  fireEvent.pointerDown(track, { clientX: 100, button: 0 });
  expect(onChange).not.toHaveBeenCalled();
  expect(slider.getAttribute('aria-valuenow')).toBe('40');
});

function renderTrack(orientation: 'horizontal' | 'vertical' = 'horizontal') {
  vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'cancelAnimationFrame', 'performance'] });
  const commit = vi.fn();
  const { container } = render(
    <GlassSlider defaultValue={20} orientation={orientation} onChangeCommit={commit} />
  );
  const track = container.querySelector<HTMLElement>('.fg-slider__track')!;
  const fill = container.querySelector<HTMLElement>('.fg-slider__fill')!;
  const thumb = screen.getByRole('slider');
  vi.spyOn(track, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 200, 200));
  return { track, fill, thumb, commit };
}

test.each(['horizontal', 'vertical'] as const)('glides the %s pill and fill together after a tap', axis => {
  const { track, fill, thumb, commit } = renderTrack(axis);
  const position = axis === 'horizontal' ? 'left' : 'bottom';
  const length = axis === 'horizontal' ? 'width' : 'height';
  fireEvent.pointerDown(track, { clientX: 160, clientY: 40 });
  fireEvent.pointerUp(track, { clientX: 160, clientY: 40 });
  expect(commit.mock.calls).toEqual([[80]]);
  expect(thumb.getAttribute('aria-valuenow')).toBe('80');
  vi.advanceTimersByTime(80);
  expect(parseFloat(thumb.style[position])).toBeGreaterThan(20);
  expect(parseFloat(thumb.style[position])).toBeLessThan(80);
  expect(fill.style[length]).toBe(thumb.style[position]);
  const along = () => Number(thumb.style.getPropertyValue('--fg-slider-scale').split(' ')[axis === 'horizontal' ? 0 : 1]);
  expect(along()).toBeGreaterThan(1);
  vi.advanceTimersByTime(140);
  expect(along()).toBeLessThan(1);
  vi.advanceTimersByTime(400);
  expect(along()).toBe(1);
  expect(thumb.style[position]).toBe('80%');
  expect(fill.style[length]).toBe('80%');
  expect(commit).toHaveBeenCalledTimes(1);
});

test('grabbing the edge of the thumb preserves the grab offset and follows movement directly', () => {
  const { thumb, track, commit } = renderTrack();
  vi.spyOn(thumb, 'getBoundingClientRect').mockReturnValue(new DOMRect(23, 0, 34, 22));
  fireEvent.pointerDown(thumb, { clientX: 52, clientY: 11 });
  expect(thumb.getAttribute('aria-valuenow')).toBe('20');
  fireEvent.pointerMove(track, { clientX: 112, clientY: 11 });
  expect(thumb.style.left).toBe('50%');
  fireEvent.pointerUp(track, { clientX: 112, clientY: 11 });
  expect(commit.mock.calls).toEqual([[50]]);
});

test('a second tap redirects the moving pill from its current position', () => {
  const { track, thumb } = renderTrack();
  fireEvent.pointerDown(track, { clientX: 200 });
  fireEvent.pointerUp(track);
  vi.advanceTimersByTime(64);
  const midway = thumb.style.left;
  fireEvent.pointerDown(track, { clientX: 0 });
  fireEvent.pointerUp(track);
  expect(thumb.style.left).toBe(midway);
  vi.advanceTimersByTime(600);
  expect(thumb.style.left).toBe('0%');
});

test('reduced motion puts the pill directly at the requested position', () => {
  vi.stubGlobal('matchMedia', () => ({ matches: true }));
  const { track, thumb, fill } = renderTrack();
  fireEvent.pointerDown(track, { clientX: 170 });
  expect(thumb.style.left).toBe('85%');
  expect(fill.style.width).toBe('85%');
});

test.each(['horizontal', 'vertical'] as const)('wheel adjusts the %s slider without focus', orientation => {
  const change = vi.fn();
  const commit = vi.fn();
  const { container } = render(
    <GlassSlider orientation={orientation} defaultValue={0.2} max={1} step={0.1}
      onChange={change} onChangeCommit={commit} />
  );
  const thumb = screen.getByRole('slider');
  const rail = container.querySelector('.fg-slider__rail')!;
  expect(fireEvent.wheel(rail, { deltaY: -100 })).toBe(false);
  expect(thumb.getAttribute('aria-valuenow')).toBe('0.3');
  expect(fireEvent.wheel(thumb, { deltaY: 3, deltaMode: 1 })).toBe(false);
  expect(thumb.getAttribute('aria-valuenow')).toBe('0.2');
  expect(document.activeElement).not.toBe(thumb);
  expect(change.mock.calls).toEqual([[0.3], [0.2]]);
  expect(commit.mock.calls).toEqual(change.mock.calls);
});

test('wheel leaves page scroll and zoom available when the slider cannot adjust', () => {
  const change = vi.fn();
  const { rerender } = render(<GlassSlider value={100} onChange={change} />);
  const thumb = screen.getByRole('slider');
  expect(fireEvent.wheel(thumb, { deltaY: -100 })).toBe(true);
  expect(fireEvent.wheel(thumb, { deltaY: 100, ctrlKey: true })).toBe(true);
  expect(fireEvent.wheel(thumb, { deltaX: 100 })).toBe(true);
  expect(fireEvent.wheel(document.body, { deltaY: 100 })).toBe(true);
  expect(change).not.toHaveBeenCalled();
  expect(fireEvent.wheel(thumb, { deltaY: 100 })).toBe(false);
  expect(change.mock.calls).toEqual([[99]]);
  expect(thumb.getAttribute('aria-valuenow')).toBe('100');
  rerender(<GlassSlider disabled value={100} onChange={change} />);
  expect(fireEvent.wheel(thumb, { deltaY: 100 })).toBe(true);
  expect(change).toHaveBeenCalledTimes(1);
});
