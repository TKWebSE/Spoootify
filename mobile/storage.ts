import { File, Paths } from 'expo-file-system';
import * as Picker from 'expo-document-picker';

export type Track = { id: string; title: string; artist: string };
export type Session = {
  favorites: string[];
  tracks: Track[];
  id: string;
  order: string[];
  random: boolean;
  repeat: 'off' | 'one' | 'all';
  position: number;
};
const initial: Session = {
  favorites: [],
  tracks: [],
  id: '',
  order: [],
  random: false,
  repeat: 'off',
  position: 0,
};
const stateFile = () => new File(Paths.document, 'playback.json');

export function restore(): Session {
  try {
    const file = stateFile();
    if (!file.exists) return initial;
    const data: Session = JSON.parse(file.textSync());
    const known = new Set(data.tracks.map((t) => t.id));
    if (
      known.has(data.id) &&
      data.order.includes(data.id) &&
      data.order.every((id) => known.has(id)) &&
      data.tracks.every(
        (t) =>
          typeof t.title === 'string' &&
          typeof t.artist === 'string' &&
          /^track-[0-9-]+\.mp3$/.test(t.id),
      )
    )
      return { ...data, favorites: data.favorites ?? [] };
  } catch {
    /* A missing or unreadable snapshot should never prevent startup. */
  }
  return initial;
}
export function save(data: Session) {
  stateFile().write(JSON.stringify(data));
}
export function source(id: string) {
  return { uri: new File(Paths.document, id).uri };
}

export async function importMusic() {
  const response = await Picker.getDocumentAsync({
    type: 'audio/mpeg',
    multiple: true,
    copyToCacheDirectory: true,
  });
  const added: Track[] = [];
  let failed = 0;
  if (!response.canceled) {
    for (const asset of response.assets) {
      const id = 'track-' + Date.now() + '-' + added.length + '.mp3';
      const dest = new File(Paths.document, id);
      const tmp = new File(asset.uri);
      try {
        if (!/\.mp3$/i.test(asset.name)) throw Error('format');
        await tmp.copy(dest);
        if (!dest.size) throw Error('empty');
        added.push({
          id,
          title: asset.name.replace(/\.mp3$/i, ''),
          artist: 'この端末',
        });
      } catch {
        failed++;
        try {
          if (dest.exists) dest.delete();
        } catch {}
      } finally {
        try {
          if (
            tmp.uri.startsWith(Paths.cache.uri.replace(/\/?$/, '/')) &&
            tmp.exists
          )
            tmp.delete();
        } catch {}
      }
    }
  }
  return { added, failed };
}
