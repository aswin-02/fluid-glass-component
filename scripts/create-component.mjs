import { appendFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';

const name = process.argv[2];
if (!/^[A-Z][a-zA-Z0-9]*$/.test(name ?? '')) {
  throw new Error('Provide a PascalCase name, e.g. pnpm create-component GlassCard');
}
const folder = 'src/components/' + name;
const test = 'tests/' + name + '.test.mjs';
if (existsSync(test) || existsSync(folder) ||
    existsSync('src/foundations/components/' + name + '.tsx')) {
  throw new Error(name + ' already exists');
}
const files = {
  'types.ts': `import type { GlassSurfaceProps } from '../../foundations';

export type ${name}Props = GlassSurfaceProps;
`,
  [name + '.tsx']: `import { GlassSurface } from '../../foundations';
import type { ${name}Props } from './types';
import './${name}.css';

export function ${name}({ className = '', ...props }: ${name}Props) {
  return <GlassSurface {...props} className={('fg-${name} ' + className).trim()} />;
}
`,
  [name + '.css']: `.fg-${name} {
  padding: 1rem;
}
`,
  [name + '.test.tsx']: `import { render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { ${name} } from './${name}';

test('${name} renders children and forwards surface attributes', () => {
  render(<${name} role="region" aria-label="Example">Sample</${name}>);
  const region = screen.getByRole('region', { name: 'Example' });
  expect(region.textContent).toContain('Sample');
});
`,
  [name + '.stories.tsx']: `import type { Meta, StoryObj } from '@storybook/react-vite';
import { ${name} } from './${name}';

const meta = {
  title: 'Components/${name}',
  component: ${name},
  tags: ['autodocs'],
} satisfies Meta<typeof ${name}>;

export default meta;
export const Default: StoryObj<typeof meta> = { args: { children: '${name}' } };
`,
  'index.ts': `export { ${name} } from './${name}';
export type { ${name}Props } from './types';
`,
};

mkdirSync(folder);
for (const [file, content] of Object.entries(files)) {
  writeFileSync(folder + '/' + file, content);
}
appendFileSync('src/components/index.ts', `export * from './${name}';\n`);
writeFileSync(test, `import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { ${name} } from 'fluid-glass-component';

test('${name} renders its children', () => {
  assert.match(renderToString(createElement(${name}, null, 'Sample')), /Sample/);
});
`, { flag: 'wx' });
