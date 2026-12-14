import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve('dist');
const docsDir = path.resolve('docs');
const excludedSegment = `${path.sep}assets${path.sep}aistudio`;

fs.rmSync(docsDir, { recursive: true, force: true });
fs.cpSync(distDir, docsDir, {
  recursive: true,
  filter: (src) => !src.includes(excludedSegment),
});
fs.writeFileSync(path.join(docsDir, '.nojekyll'), '');
