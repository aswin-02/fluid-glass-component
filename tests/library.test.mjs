import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import * as glass from 'fluid-glass-component';

const require = createRequire(import.meta.url);

test('CommonJS and ESM expose the same public API', () => {
  assert.deepEqual(Object.keys(require('fluid-glass-component')).sort(), Object.keys(glass).sort());
});

test('a loading button renders disabled on the server', () => {
  const html = renderToString(createElement(glass.FluidGlassButton, { loading: true }, 'Save'));
  assert.match(html, /<button[^>]*disabled/);
});

test('the stylesheet contains foundation and button styles', () => {
  const css = readFileSync(require.resolve('fluid-glass-component/style.css'), 'utf8');
  assert.ok(css.includes('.fg-panel'));
  assert.ok(css.includes('.fg-btn'));
});
