// 初期画面の描画処理。
// DOM に依存しない純粋関数として HTML 文字列を返すので、Node のテストからも同じ関数を検証できる。
// PC とスマホのレイアウト切り替えは CSS（src/styles.css のメディアクエリ）で行い、マークアップは共通。

// 画面に表示するナビゲーション項目。中身の画面は今後の Issue で作るため、ここでは見出しだけ。
export const NAV_ITEMS = [
  { id: "home", label: "ホーム" },
  { id: "library", label: "ライブラリ" },
  { id: "offline", label: "端末保存" },
  { id: "settings", label: "設定" },
];

/**
 * HTML に埋め込む文字列をエスケープする。
 * サンプル以外のデータ（曲名など）を将来流し込んでもマークアップが壊れないようにするため。
 * @param {unknown} value
 * @returns {string}
 */
export function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

/**
 * 秒数を「分:秒」表記にする（例: 214 → "3:34"）。
 * @param {number} totalSec
 * @returns {string}
 */
export function formatDuration(totalSec) {
  const sec = Math.max(0, Math.floor(totalSec));
  const m = Math.floor(sec / 60);
  const s = String(sec % 60).padStart(2, "0");
  return `${m}:${s}`;
}

/**
 * 初期画面全体の HTML を組み立てる。
 * @param {{ tracks: import("./sample-data.js").Track[], playlists: import("./sample-data.js").Playlist[], nowPlayingId?: string }} library
 * @returns {string}
 */
export function renderApp(library) {
  const trackById = new Map(library.tracks.map((t) => [t.id, t]));
  const nowPlaying = library.nowPlayingId ? trackById.get(library.nowPlayingId) : undefined;

  // ナビゲーション。PC では左サイドバー、スマホでは画面下部のタブバーとして表示される。
  const nav = NAV_ITEMS.map(
    (item, i) =>
      `<li><a href="#${item.id}" class="nav-link"${i === 0 ? ' aria-current="page"' : ""}>${escapeHtml(item.label)}</a></li>`,
  ).join("");

  // プレイリスト一覧。曲数は trackIds のうち実在する曲だけを数える。
  const playlists = library.playlists
    .map((p) => {
      const count = p.trackIds.filter((id) => trackById.has(id)).length;
      return `<li class="card" data-testid="playlist"><span class="card-title">${escapeHtml(p.name)}</span><span class="card-sub">${count} 曲</span></li>`;
    })
    .join("");

  // 曲一覧。
  const tracks = library.tracks
    .map(
      (t) =>
        `<li class="track" data-testid="track"><div class="track-main"><span class="track-title">${escapeHtml(t.title)}</span><span class="track-artist">${escapeHtml(t.artist)} · ${escapeHtml(t.album)}</span></div><span class="track-duration">${formatDuration(t.durationSec)}</span></li>`,
    )
    .join("");

  // 再生バー。見た目の確認用で、ボタンは無効化してある（音声再生は対象外）。
  const player = nowPlaying
    ? `<footer class="player" aria-label="再生中"><div class="player-info"><span class="player-title">${escapeHtml(nowPlaying.title)}</span><span class="player-artist">${escapeHtml(nowPlaying.artist)}</span></div><button type="button" class="player-button" disabled aria-label="再生（未実装）">▶</button></footer>`
    : "";

  return [
    `<div class="app" data-testid="app-root">`,
    `<header class="app-header"><h1 class="logo">Spoootify</h1></header>`,
    `<nav class="app-nav" aria-label="メイン"><ul>${nav}</ul></nav>`,
    `<main class="app-main" id="home">`,
    `<section aria-labelledby="playlists-heading"><h2 id="playlists-heading">プレイリスト</h2><ul class="card-list">${playlists}</ul></section>`,
    `<section aria-labelledby="tracks-heading"><h2 id="tracks-heading">ライブラリの曲</h2><ul class="track-list">${tracks}</ul></section>`,
    `</main>`,
    player,
    `</div>`,
  ].join("");
}
