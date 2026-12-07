import { readFile, writeFile } from 'node:fs/promises';
import { render } from '../.prerender/entry-server.js';
const file = 'dist/index.html';
const html = await readFile(file, 'utf8');
await writeFile(
  file,
  html.replace(
    '<div id="root"></div>',
    '<div id="root">' + render() + '</div>',
  ),
);
console.log('Pre-rendered portfolio HTML.');
