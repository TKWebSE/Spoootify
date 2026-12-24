import { shuffled, target } from './queue.js';

const root = document.querySelector('#app');
root.innerHTML = `
<header><b>◉　SPOOOTIFY</b><small>LOCAL PLAYER</small></header>
<section><div id="art" aria-hidden="true"></div>
<div class="now"><p id="status" aria-live="polite">ローカル再生</p>
<h1 id="title">好きな曲を聴こう</h1><p id="artist">「＋ MP3を追加」で曲を選択</p>
<audio controls preload="metadata"></audio>
<div class="controls">
<button id="shuffle" aria-pressed="false">シャッフル</button>
<button id="prev" aria-label="前の曲">◀◀</button>
<button id="next" aria-label="次の曲">▶▶</button>
<button id="repeat" aria-pressed="false">リピート</button>
</div></div></section>
<div class="head"><h2>ライブラリ</h2><button id="add">＋ MP3を追加</button></div>
<input id="picker" hidden multiple type="file" accept=".mp3,audio/mpeg">
<input type="search" id="search" placeholder="曲を検索" aria-label="曲を検索">
<div id="list"></div><p>選んだファイルはこのページ内で再生します。ページを閉じると追加した曲は一覧から消えます。</p>`;
const el = (id) => document.getElementById(id);
const audio = root.querySelector('audio');
const tracks = [];
let index = 0,
  order = [],
  random = false,
  repeat = 'off';
function draw() {
  const list = el('list');
  list.replaceChildren();
  tracks.forEach((t, i) => {
    if (
      !(t.title + ' ' + t.artist)
        .toLowerCase()
        .includes(el('search').value.trim().toLowerCase())
    )
      return;
    const row = document.createElement('button');
    row.className = 'track';
    row.setAttribute('aria-current', String(i === index));
    row.textContent =
      (i === index ? '▶' : String(i + 1).padStart(2, '0')) + '　 ' + t.title;
    row.onclick = () => choose(i);
    list.append(row);
  });
  if (!list.childElementCount)
    list.textContent = tracks.length
      ? '該当する曲がありません'
      : 'MP3は複数まとめて選べます。';
}
function choose(i, play = true) {
  index = i;
  const t = tracks[i];
  audio.src = t.url;
  el('title').textContent = t.title;
  el('artist').textContent = t.artist;
  el('art').style.filter = 'hue-rotate(' + i * 95 + 'deg)';
  el('status').textContent = '再生待ち';
  if ('mediaSession' in navigator && typeof MediaMetadata !== 'undefined')
    navigator.mediaSession.metadata = new MediaMetadata({
      title: t.title,
      artist: t.artist,
    });
  draw();
  if (play)
    audio.play().catch((e) => {
      if (e.name !== 'AbortError')
        el('status').textContent = '再生できません。ファイルを確認してください';
    });
}
function step(by, ended = false) {
  if (!tracks.length) return;
  const next = target(order, index, by, repeat, ended);
  if (next === null) {
    audio.currentTime = 0;
    el('status').textContent = '再生終了';
  } else choose(next);
}
el('prev').onclick = () => step(-1);
el('next').onclick = () => step(1);
audio.onended = () => step(1, true);
audio.onplaying = () => (el('status').textContent = '再生中');
audio.onpause = () => {
  if (!audio.ended && audio.paused) el('status').textContent = '一時停止';
};
audio.onerror = () =>
  (el('status').textContent = '再生できません。別の曲を選んでください');
el('shuffle').onclick = () => {
  if (!tracks.length) return;
  random = !random;
  el('shuffle').setAttribute('aria-pressed', String(random));
  const ids = tracks.map((_, i) => i);
  order = random ? shuffled(ids, index) : ids;
};
el('repeat').onclick = () => {
  repeat = repeat === 'off' ? 'all' : repeat === 'all' ? 'one' : 'off';
  el('repeat').textContent = {
    off: 'リピート',
    all: '全曲反復',
    one: '1曲反復',
  }[repeat];
  el('repeat').setAttribute('aria-pressed', String(repeat !== 'off'));
};
el('search').oninput = draw;
el('add').onclick = () => el('picker').click();
el('picker').onchange = () => {
  const first = tracks.length;
  for (const f of el('picker').files) {
    if (!/\.mp3$/i.test(f.name) || !f.size) continue;
    order.push(tracks.length);
    tracks.push({
      title: f.name.slice(0, -4),
      artist: 'この端末',
      url: URL.createObjectURL(f),
    });
  }
  el('picker').value = '';
  el('search').value = '';
  if (tracks.length > first) {
    if (random)
      order = shuffled(
        tracks.map((_, i) => i),
        first,
      );
    choose(first);
  } else el('status').textContent = 'MP3を選んでください';
};
if ('mediaSession' in navigator) {
  for (const [action, fn] of [
    ['nexttrack', () => step(1)],
    ['previoustrack', () => step(-1)],
  ]) {
    try {
      navigator.mediaSession.setActionHandler(action, fn);
    } catch {}
  }
}
draw();
