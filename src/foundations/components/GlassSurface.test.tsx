import { render, screen } from '@testing-library/react';
import { expect, test, vi } from 'vitest';
import { GlassProvider } from './GlassProvider';
import { GlassSurface } from './GlassSurface';

test('inherits provider defaults while allowing local overrides', () => {
  render(<GlassProvider variant="dark">
    <GlassSurface aria-label="Inherited" />
    <GlassSurface aria-label="Override" variant="clear" />
  </GlassProvider>);
  expect(screen.getByLabelText('Inherited').classList.contains('fg-surface--dark')).toBe(true);
  expect(screen.getByLabelText('Override').classList.contains('fg-surface--clear')).toBe(true);
});

test.each(['auto', 'css', 'webgl'] as const)('%s keeps the CSS layer without a texture', mode => {
  const { container } = render(<GlassSurface mode={mode}>Hello</GlassSurface>);
  expect(container.querySelector('.fg-surface__css-glass')).not.toBeNull();
  expect(!!container.querySelector('canvas')).toBe(mode === 'webgl');
});

test('only loads a direct backdrop when WebGL is enabled', () => {
  const createImage = vi.fn(function () {});
  vi.stubGlobal('Image', createImage);
  const { rerender } = render(<GlassSurface mode="css" backdropSrc="/backdrop.png" />);
  expect(createImage).not.toHaveBeenCalled();
  rerender(<GlassSurface mode="auto" backdropSrc="/backdrop.png" />);
  expect(createImage).toHaveBeenCalledOnce();
});
