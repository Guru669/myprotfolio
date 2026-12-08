import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import { join } from 'node:path';

test('production HTML contains pre-rendered portfolio and mobile viewport', async () => {
  const html = await readFile('dist/index.html', 'utf8');
  assert.match(html, /Guru Prasanth/i);
  assert.match(html, /viewport-fit=cover/);
  for (const id of ['about', 'skills', 'projects', 'journey', 'contact']) {
    assert.ok(html.includes('id="' + id + '"'), 'Missing section: ' + id);
  }
  for (const match of html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)) {
    assert.ok((await stat(join('dist', match[1]))).size > 0);
  }
});

test('all required project and CRT assets are included', async () => {
  for (const file of [
    'crt/loop.mp4',
    'crt/dive.mp4',
    'crt/return.mp4',
    'crt/pc.glb',
    'crt/poster.webp',
    'crt/screen.webp',
    'media/myml.webp',
    'media/patex.webp',
    'media/adb.webp',
    'media/complaint-hub.png',
    'media/tower-car-wagon.png',
  ]) {
    assert.ok(
      (await stat(join('dist', file))).size > 0,
      'Missing asset: ' + file,
    );
  }
});
