import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

// CSS is distributed separately. Use explicit ESM paths for NodeNext consumers.
for (const name of readdirSync('dist', { recursive: true })) {
  if (!name.endsWith('.d.ts')) continue;
  const file = join('dist', name);
  const types = readFileSync(file, 'utf8')
    .replace(/^import ['"].*\.css['"];\s*$/gm, '')
    .replace(/(from |import\()(['"])(\.[^'"]+)\2/g, (_, prefix, quote, path) => {
      const base = join(dirname(file), path);
      const suffix = existsSync(base + '.d.ts') ? '.js' : '/index.js';
      return prefix + quote + path + suffix + quote;
    });
  writeFileSync(file, types);
}
writeFileSync('dist/style.d.ts', 'export {};\n');
