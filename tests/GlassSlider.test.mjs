import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { GlassSlider } from 'fluid-glass-component';

test('GlassSlider renders its ARIA slider state on the server', () => {
  const html = renderToString(
    createElement(GlassSlider, {
      label: 'Volume',
      defaultValue: 42,
      min: 0,
      max: 100,
      showValue: true,
    })
  );
  assert.match(html, /role="slider"/);
  assert.match(html, /aria-valuenow="42"/);
  assert.match(html, />Volume</);
});
