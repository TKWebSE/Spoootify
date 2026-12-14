// 初期画面で使う自作サンプルデータ。
// 実在の楽曲・アーティストではなく、外部サービスとも連携しない（Issue #3 の対象外）。
// 実データ取得の仕組みができたら、同じ形のデータを渡す想定。

/** @typedef {{ id: string, title: string, artist: string, album: string, durationSec: number }} Track */
/** @typedef {{ id: string, name: string, trackIds: string[] }} Playlist */

/** @type {Track[]} */
export const sampleTracks = [
  { id: "t1", title: "Morning Static", artist: "Sample Artist A", album: "Demo Album 1", durationSec: 214 },
  { id: "t2", title: "Paper Lanterns", artist: "Sample Artist B", album: "Demo Album 2", durationSec: 187 },
  { id: "t3", title: "Late Train Home", artist: "Sample Artist A", album: "Demo Album 1", durationSec: 245 },
  { id: "t4", title: "Quiet Orbit", artist: "Sample Artist C", album: "Demo Single", durationSec: 199 },
];

/** @type {Playlist[]} */
export const samplePlaylists = [
  { id: "p1", name: "お気に入り", trackIds: ["t1", "t3"] },
  { id: "p2", name: "新曲発掘（サンプル）", trackIds: ["t2", "t4"] },
];

// 初期画面に渡すデータ一式。nowPlaying は表示確認用で、実際の再生は行わない。
export const sampleLibrary = {
  tracks: sampleTracks,
  playlists: samplePlaylists,
  nowPlayingId: "t1",
};
