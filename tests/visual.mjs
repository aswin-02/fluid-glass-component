import assert from 'node:assert/strict';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright';
import { build } from 'vite';

// Build the fixture in memory so it needs no running development server.
const result = await build({
  configFile: false,
  define: { 'process.env.NODE_ENV': '"production"' },
  build: {
    write: false,
    lib: { entry: 'tests/visual.jsx', name: 'Fixture', formats: ['iife'] },
  },
});
const output = result[0].output;
const script = output.find(file => file.type === 'chunk').code;
const styles = output.find(file => file.fileName.endsWith('.css')).source;
const browser = await chromium.launch(process.env.CHROME_PATH
  ? { executablePath: process.env.CHROME_PATH } : {});
try {
  const page = await browser.newPage({ viewport: { width: 640, height: 240 }, reducedMotion: 'reduce' });
  await page.setContent('<main></main>');
  await page.addStyleTag({ content: styles });
  await page.addStyleTag({ content: 'body { margin:0; background:linear-gradient(120deg,#223464,#991c67); } main { display:flex; gap:20px; padding:60px; }' });
  await page.addScriptTag({ content: script });
  const toggle = page.getByRole('button', { name: 'Bold' });
  await toggle.waitFor({ timeout: 5000 });
  await page.keyboard.press('Tab');
  await page.keyboard.press('Space');
  assert.equal(await toggle.getAttribute('aria-pressed'), 'true');
  const snapshot = await page.screenshot({ animations: 'disabled' });
  const baseline = 'tests/screenshots/buttons.png';
  if (process.argv.includes('--update')) {
    mkdirSync('tests/screenshots', { recursive: true });
    writeFileSync(baseline, snapshot);
  } else {
    mkdirSync('test-results', { recursive: true });
    writeFileSync('test-results/buttons.png', snapshot);
    assert.ok(snapshot.equals(readFileSync(baseline)), 'Inspect test-results/buttons.png against ' + baseline);
  }
} finally {
  await browser.close();
}
