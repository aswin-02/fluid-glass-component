import { expect, test } from 'vitest';
import { parseCssColorToRgb } from './color';

test.each(['#0fF', ' #00ffff ', 'rgb(0,255,255)', 'rgba(0, 255, 255, 0.4)'])(
  'normalizes %s to shader channels', value => {
    expect(parseCssColorToRgb(value)).toEqual([0, 1, 1]);
  }
);

test.each([undefined, '#xyz', 'transparent'])('rejects unsupported tint %s', value => {
  expect(parseCssColorToRgb(value)).toBeNull();
});
