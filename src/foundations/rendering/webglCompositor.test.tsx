import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';
import { GlassProvider, useGlassContext } from '../components/GlassProvider';
import { GlassSurface } from '../components/GlassSurface';

// jsdom has no GPU. Track allocations and transfers at the WebGL boundary.
const textures = new Set<object>();
const uploads: unknown[] = [];
const draw = vi.fn();
const gl = new Proxy({
  drawArrays: draw,
  createTexture() {
    const texture = {};
    textures.add(texture);
    return texture;
  },
  deleteTexture(texture: object) { textures.delete(texture); },
  texImage2D(...args: unknown[]) { uploads.push(args[5]); },
}, { get: (target, key) => Reflect.get(target, key) ?? (() => true) });

function setup() {
  uploads.length = 0;
  draw.mockClear();
  vi.useFakeTimers();
  vi.stubGlobal('ResizeObserver', class { observe() {} disconnect() {} });
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(
    () => gl as unknown as WebGLRenderingContext
  );
  return document.createElement('canvas');
}

afterEach(() => { vi.useRealTimers(); });

function frame() {
  act(() => { vi.advanceTimersByTime(16); });
}

test('shares a texture until its last surface switches source or unmounts', () => {
  const source = setup();
  const scene = (canvas: HTMLCanvasElement, second: boolean) => (
    <GlassProvider backdropSrc={canvas}>
      <GlassSurface />
      {second && <GlassSurface />}
    </GlassProvider>
  );
  const { rerender, unmount, container } = render(scene(source, true));
  frame();
  expect(container.querySelectorAll('.fg-surface__css-glass')).toHaveLength(0);
  expect(textures.size).toBe(1);
  rerender(scene(source, false));
  expect(textures.size).toBe(1);
  rerender(scene(document.createElement('canvas'), false));
  frame();
  expect(textures.size).toBe(1);
  unmount();
  expect(textures.size).toBe(0);
});

test('transfers one animated backdrop per frame across two surfaces', () => {
  const source = setup();
  render(<GlassProvider backdropSrc={source} animated>
    <GlassSurface /><GlassSurface />
  </GlassProvider>);
  frame();
  expect(uploads).toEqual([source]);
  frame();
  expect(uploads).toEqual([source, source]);
});

test('coalesces scroll events into one draw per surface and reuses provider geometry', () => {
  const source = setup();
  const measure = vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect')
    .mockReturnValue(new DOMRect(0, 0, 100, 40));
  render(
    <GlassProvider backdropSrc={source}>
      <GlassSurface /><GlassSurface />
    </GlassProvider>
  );
  frame();
  draw.mockClear();
  measure.mockClear();

  for (let index = 0; index < 3; index++) fireEvent.scroll(window);
  expect(draw).not.toHaveBeenCalled();
  frame();
  expect(draw).toHaveBeenCalledTimes(2);
  expect(measure).toHaveBeenCalledTimes(3);
  expect(uploads).toEqual([source]);
});

test('refreshes an inherited canvas when notified from a nested provider', () => {
  const source = setup();
  function Notify() {
    const context = useGlassContext();
    return <button onClick={context?.notifyFrame}>Refresh backdrop</button>;
  }
  render(
    <GlassProvider backdropSrc={source}>
      <GlassProvider variant="dark"><Notify /><GlassSurface /></GlassProvider>
    </GlassProvider>
  );
  frame();
  expect(uploads).toEqual([source]);
  fireEvent.click(screen.getByRole('button', { name: 'Refresh backdrop' }));
  frame();
  expect(uploads).toEqual([source, source]);
});

test('releases the active texture when the surface host changes before unmount', () => {
  const source = setup();
  const scene = (as: 'div' | 'section') => (
    <GlassProvider backdropSrc={source} animated>
      <GlassSurface as={as} />
    </GlassProvider>
  );
  const { rerender, unmount } = render(scene('div'));
  frame();
  rerender(scene('section'));
  frame();
  unmount();
  expect(textures.size).toBe(0);
});
