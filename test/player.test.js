import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from '../scripts/serve.js';

test('ブラウザ版で保存ファイルは公開しない', async (t) => {
  const server = createServer();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  t.after(() => server.close());
  const get = (path) =>
    fetch('http://127.0.0.1:' + server.address().port + path);
  assert.equal((await get('/mobile/assets/private.mp3')).status, 404);
  assert.equal((await get('/mobile/storage.ts')).status, 404);
});

test('選曲・曲送り・曲末・1曲反復で同じ再生要素を使う', async (t) => {
  const nodes = new Map();
  function node() {
    return {
      querySelector: () => audio,
      style: {},
      value: '',
      append() {
        this.childElementCount++;
      },
      replaceChildren() {
        this.childElementCount = 0;
      },
      setAttribute() {},
    };
  }
  const audio = { play: async () => audio.onplaying() };
  globalThis.document = {
    getElementById(id) {
      if (!nodes.has(id)) nodes.set(id, node());
      return nodes.get(id);
    },
    createElement: node,
    querySelector: (key) => (key === 'audio' ? audio : node()),
  };
  t.after(() => delete globalThis.document);
  await import('../src/main.js');
  assert.equal(audio.src, undefined);
  nodes.get('picker').files = ['first.mp3', 'second.mp3'].map(
    (name) => new File(['test'], name),
  );
  nodes.get('picker').onchange();
  const initial = audio.src;
  assert.match(initial, /^blob:/);
  nodes.get('next').onclick();
  assert.notEqual(audio.src, initial);
  assert.equal(nodes.get('status').textContent, '再生中');
  audio.onended();
  assert.equal(audio.currentTime, 0);
  nodes.get('repeat').onclick();
  audio.onended();
  assert.equal(audio.src, initial);
  nodes.get('repeat').onclick();
  audio.onended();
  assert.equal(audio.src, initial);
});
