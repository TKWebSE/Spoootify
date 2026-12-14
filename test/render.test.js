// 初期画面の描画テスト（Node 標準の node:test を使用。追加インストール不要）。
// 実行: npm test  または  node --test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";

import { renderApp, escapeHtml, formatDuration, NAV_ITEMS } from "../src/render.js";
import { sampleLibrary } from "../src/sample-data.js";
import { createServer, ROOT_DIR } from "../scripts/serve.js";

// 出現回数を数える小さなヘルパー。
const count = (html, needle) => html.split(needle).length - 1;

test("サンプルデータで初期画面の主要要素が描画される", () => {
  const html = renderApp(sampleLibrary);

  assert.match(html, /data-testid="app-root"/);
  assert.match(html, /<h1 class="logo">Spoootify<\/h1>/);
  for (const item of NAV_ITEMS) {
    assert.ok(html.includes(`>${item.label}</a>`), `ナビ項目 ${item.label} がない`);
  }
  assert.equal(count(html, 'data-testid="playlist"'), sampleLibrary.playlists.length);
  assert.equal(count(html, 'data-testid="track"'), sampleLibrary.tracks.length);
  for (const t of sampleLibrary.tracks) {
    assert.ok(html.includes(t.title), `曲 ${t.title} がない`);
  }
  // 再生バーに再生中の曲が出る。
  assert.match(html, /<footer class="player"[^>]*>.*Morning Static/);
});

test("プレイリストの曲数は存在する曲だけを数える", () => {
  const html = renderApp({
    tracks: [{ id: "a", title: "A", artist: "X", album: "Y", durationSec: 60 }],
    playlists: [{ id: "p", name: "P", trackIds: ["a", "missing"] }],
  });
  assert.match(html, /1 曲/);
});

test("データが空でも描画でき、再生バーは出ない", () => {
  const html = renderApp({ tracks: [], playlists: [] });
  assert.match(html, /data-testid="app-root"/);
  assert.equal(count(html, 'data-testid="track"'), 0);
  assert.ok(!html.includes('class="player"'));
});

test("曲名などの文字列は HTML エスケープされる", () => {
  const html = renderApp({
    tracks: [{ id: "x", title: "<script>alert(1)</script>", artist: "A&B", album: "\"Q\"", durationSec: 1 }],
    playlists: [],
  });
  assert.ok(!html.includes("<script>"));
  assert.ok(html.includes("&lt;script&gt;"));
  assert.ok(html.includes("A&amp;B"));
  assert.equal(escapeHtml("'"), "&#39;");
});

test("再生時間は 分:秒 で表示される", () => {
  assert.equal(formatDuration(214), "3:34");
  assert.equal(formatDuration(5), "0:05");
  assert.equal(formatDuration(-3), "0:00");
});

test("PC・スマホ幅に対応する設定がある", async () => {
  const indexHtml = await readFile(path.join(ROOT_DIR, "index.html"), "utf8");
  const css = await readFile(path.join(ROOT_DIR, "src", "styles.css"), "utf8");
  // スマホで等倍表示するための viewport 指定。
  assert.match(indexHtml, /<meta name="viewport" content="width=device-width/);
  // PC レイアウトへの切り替え点。
  assert.match(css, /@media \(min-width: 768px\)/);
});

test("開発サーバーが初期画面を配信し、許可外のファイルは返さない", async (t) => {
  const server = createServer();
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  t.after(() => server.close());
  const base = `http://127.0.0.1:${server.address().port}`;

  const top = await fetch(`${base}/`);
  assert.equal(top.status, 200);
  assert.match(await top.text(), /<div id="app"><\/div>/);

  const js = await fetch(`${base}/src/main.js`);
  assert.equal(js.status, 200);
  assert.match(js.headers.get("content-type"), /javascript/);

  // リポジトリ内でも配信対象外のファイルや、ルート外へのパスは 404。
  assert.equal((await fetch(`${base}/package.json`)).status, 404);
  assert.equal((await fetch(`${base}/src/..%2fpackage.json`)).status, 404);
});
