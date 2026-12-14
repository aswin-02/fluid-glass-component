import { createRef } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { expect, test, vi } from 'vitest';
import { FluidGlassButton } from './FluidGlassButton';

test('forwards a native button ref and handles clicks without submitting a form', () => {
  const ref = createRef<HTMLButtonElement>();
  const click = vi.fn();
  const submit = vi.fn();
  render(<form onSubmit={submit}>
    <FluidGlassButton ref={ref} onClick={click} size="lg" variant="dark"
      leftIcon={<span aria-hidden>+</span>} rightIcon={<span aria-hidden>→</span>}>
      Add
    </FluidGlassButton>
  </form>);
  const button = screen.getByRole('button', { name: 'Add' });
  expect(ref.current).toBe(button);
  expect(button.classList.contains('fg-btn--lg')).toBe(true);
  expect(button.classList.contains('fg-surface--dark')).toBe(true);
  expect(button.textContent).toBe('+Add→');
  fireEvent.click(button);
  expect(click).toHaveBeenCalledOnce();
  expect(submit).not.toHaveBeenCalled();
});

test.each(['disabled', 'loading'] as const)('%s prevents activation', state => {
  const click = vi.fn();
  render(<FluidGlassButton {...{ [state]: true }} onClick={click}>Save</FluidGlassButton>);
  const button = screen.getByRole('button');
  expect(button.matches(':disabled')).toBe(true);
  button.click();
  expect(click).not.toHaveBeenCalled();
  expect(button.getAttribute('aria-busy')).toBe(state === 'loading' ? 'true' : null);
  expect(!!button.querySelector('.fg-btn__spinner')).toBe(state === 'loading');
});

test('reduced motion suppresses ripples while keeping the action available', () => {
  vi.stubGlobal('matchMedia', (query: string) => ({ matches: query.includes('reduced-motion') }));
  const click = vi.fn();
  render(<FluidGlassButton clickAnimation rippleEnabled onClick={click}>Go</FluidGlassButton>);
  fireEvent.click(screen.getByRole('button'));
  expect(click).toHaveBeenCalledOnce();
  expect(document.querySelector('.fg-wave')).toBeNull();
});
