import React, { useEffect, useRef, useState } from 'react';
import {
  AppState,
  FlatList,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import Slider from '@react-native-community/slider';
import {
  useAudioPlayer,
  useAudioPlayerStatus,
  setAudioModeAsync,
} from 'expo-audio';
import { clock, shuffled, target } from '../src/queue';
import { restore, save, source, importMusic, Session, Track } from './storage';

const mint = '#9af5ba';
const palette = ['#fa996b', '#a795ff', '#69c0de', '#c6cf75'];
function Cover({ index }: { index: number }) {
  return (
    <View style={[s.art, { backgroundColor: palette[index % 4] }]}>
      {[0, 1, 2, 3, 4].map((i) => (
        <View
          key={i}
          style={[s.ring, { left: i * 6 - 13, top: index % 2 ? -16 : 10 }]}
        />
      ))}
    </View>
  );
}
function Button({
  name,
  label,
  action,
  on = false,
  big = false,
}: {
  name: string;
  label: string;
  action: () => void;
  on?: boolean;
  big?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={name}
      onPress={action}
      style={({ pressed }) => [
        s.button,
        big && s.play,
        pressed && { opacity: 0.6 },
      ]}
    >
      <Text
        style={{
          fontSize: big ? 19 : 13,
          fontWeight: '700',
          color: big ? '#102519' : on ? mint : '#e8f3ed',
        }}
      >
        {label}
      </Text>
    </Pressable>
  );
}

type Props = {
  track: Track;
  start: number;
  autoplay: boolean;
  session: Session;
  position: React.MutableRefObject<number>;
  persist: () => void;
  step: (step: number, ended?: boolean) => void;
  toggleShuffle: () => void;
  toggleRepeat: () => void;
};
function Transport({
  track,
  start,
  autoplay,
  session,
  position,
  persist,
  step,
  toggleShuffle,
  toggleRepeat,
}: Props) {
  const player = useAudioPlayer(source(track.id), { updateInterval: 300 });
  const status = useAudioPlayerStatus(player);
  const [drag, setDrag] = useState<number | null>(null);
  const [problem, setProblem] = useState('');
  const [ready, setReady] = useState(false);
  const finished = useRef(false);
  const initialized = useRef(false);
  useEffect(
    () => () => {
      try {
        player.pause();
        player.clearLockScreenControls();
      } catch {}
    },
    [player],
  );
  const lastSaved = useRef(0);
  const enable = () => {
    try {
      player.setActiveForLockScreen(
        true,
        { title: track.title, artist: track.artist },
        { showSeekBackward: true, showSeekForward: true },
      );
    } catch {
      setProblem('ロック画面での操作を有効にできませんでした');
    }
  };
  const play = () => {
    setProblem('');
    finished.current = false;
    try {
      player.play();
      enable();
    } catch {
      setProblem('再生できません。別の曲を選んでください');
    }
  };
  useEffect(() => {
    if (ready || !status.isLoaded || initialized.current) return;
    initialized.current = true;
    let active = true;
    async function init() {
      try {
        if (start > 0 && start < player.duration) await player.seekTo(start);
      } catch {
        if (active) setProblem('前回の位置を復元できませんでした');
      }
      if (!active) return;
      setReady(true);
      if (autoplay && !ready) play();
    }
    void init();
    return () => {
      active = false;
      initialized.current = false;
    };
  }, [status.isLoaded, player, ready]);
  useEffect(() => {
    if (!ready) return;
    if (
      (status.didJustFinish || status.playbackState === 'ended') &&
      !finished.current
    ) {
      finished.current = true;
      position.current = 0;
      persist();
      step(1, true);
      return;
    }
    if (!status.isLoaded || finished.current) return;
    position.current = status.currentTime;
    if (!status.playing || Date.now() - lastSaved.current > 4000) {
      lastSaved.current = Date.now();
      persist();
    }
  }, [ready, status.currentTime, status.playing, status.didJustFinish]);
  const error = status.error || status.playbackState === 'error';
  return (
    <View style={s.panel}>
      <Text style={s.tag}>
        {error
          ? '読み込み失敗'
          : !ready
            ? '準備中'
            : status.playing
              ? '再生中'
              : '停止中'}
      </Text>
      <Text testID="selection" style={s.selected} numberOfLines={1}>
        {track.title}
      </Text>
      {error || problem ? (
        <Text style={s.error}>
          {error ? 'この曲を再生できません。別の曲を選んでください' : problem}
        </Text>
      ) : null}
      <Slider
        accessibilityLabel="再生位置"
        minimumValue={0}
        maximumValue={status.duration || 1}
        disabled={!ready || !status.duration}
        value={drag ?? status.currentTime}
        minimumTrackTintColor={mint}
        maximumTrackTintColor="#577366"
        thumbTintColor={mint}
        onValueChange={setDrag}
        onSlidingComplete={async (value) => {
          try {
            await player.seekTo(value);
            position.current = value;
            persist();
          } catch {
            setProblem('再生位置を変更できませんでした');
          } finally {
            setDrag(null);
          }
        }}
      />
      <View style={s.between}>
        <Text style={s.meta}>{clock(drag ?? status.currentTime)}</Text>
        <Text style={s.meta}>{clock(status.duration)}</Text>
      </View>
      <View style={s.between}>
        <Button
          name="シャッフル"
          label={session.random ? 'ランダム' : '曲順'}
          on={session.random}
          action={toggleShuffle}
        />
        <Button name="前の曲" label="◀◀" action={() => step(-1)} />
        <Button
          big
          name={status.playing ? '一時停止' : '再生'}
          label={status.playing ? 'Ⅱ' : '▶'}
          action={() => {
            if (status.playing) player.pause();
            else if (ready) play();
            else setProblem('曲を読み込んでいます');
          }}
        />
        <Button name="次の曲" label="▶▶" action={() => step(1)} />
        <Button
          name="リピート"
          label={{ off: '反復なし', one: '1曲', all: '全曲' }[session.repeat]}
          on={session.repeat !== 'off'}
          action={toggleRepeat}
        />
      </View>
    </View>
  );
}

export function Library() {
  const [data, setData] = useState(restore);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState(0);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [generation, setGeneration] = useState(0);
  const [mode, setMode] = useState(false);
  const position = useRef(data.position);
  const latest = useRef(data);
  latest.current = data;
  const persist = () => {
    try {
      save({ ...latest.current, position: position.current });
    } catch {
      setMessage('再生状態を保存できません。空き容量を確認してください');
    }
  };
  useEffect(() => {
    persist();
  }, [data]);
  useEffect(() => {
    setAudioModeAsync({
      playsInSilentMode: true,
      shouldPlayInBackground: true,
      interruptionMode: 'doNotMix',
    })
      .catch(() => setMessage('バックグラウンド再生を設定できませんでした'))
      .finally(() => setMode(true));
    const sub = AppState.addEventListener('change', (state) => {
      if (state !== 'active') persist();
    });
    return () => sub.remove();
  }, []);
  const current = data.tracks.find((t) => t.id === data.id);
  function select(id: string, auto = true) {
    position.current = 0;
    setData((d) => ({ ...d, id, position: 0 }));
    setGeneration((g) => (auto ? Math.abs(g) + 1 : -Math.abs(g) - 1));
  }
  function step(delta: number, ended = false) {
    const id = target(data.order, data.id, delta, data.repeat, ended);
    select(id ?? data.id, !!id);
  }
  const matches = data.tracks.filter(
    (t) =>
      (filter === 0 || data.favorites.includes(t.id)) &&
      (t.title + ' ' + t.artist)
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  async function add() {
    if (busy) return;
    setBusy(true);
    setMessage('');
    try {
      const { added, failed } = await importMusic();
      if (added.length) {
        setQuery('');
        setFilter(0);
        setData((d) => ({
          ...d,
          id: d.id || added[0].id,
          tracks: [...d.tracks, ...added],
          order: [...d.order, ...added.map((t) => t.id)],
        }));
      }
      if (failed)
        setMessage(
          failed +
            ' 件を取り込めませんでした。MP3形式と空き容量を確認してください',
        );
    } catch {
      setMessage('ファイルを開けませんでした');
    } finally {
      setBusy(false);
    }
  }
  return (
    <SafeAreaView style={s.screen}>
      <StatusBar barStyle="light-content" />
      <View style={s.top}>
        <Text style={s.tag}>SPOOOTIFY / LOCAL</Text>
        <View style={s.between}>
          <Text accessibilityRole="header" style={s.heading}>
            ライブラリ
          </Text>
          <Pressable
            accessibilityRole="button"
            disabled={busy}
            style={s.add}
            onPress={add}
          >
            <Text style={s.addText}>{busy ? '取込中…' : '＋ MP3を追加'}</Text>
          </Pressable>
        </View>
        <TextInput
          accessibilityLabel="ライブラリ検索"
          style={s.search}
          placeholder="曲を検索"
          placeholderTextColor="#aab5b0"
          value={query}
          onChangeText={setQuery}
        />
        <View style={s.between}>
          {['すべて', 'お気に入り'].map((name, i) => (
            <Pressable
              key={name}
              accessibilityRole="button"
              style={s.filter}
              onPress={() => setFilter(i)}
            >
              <Text style={{ color: filter === i ? mint : '#b5bdb9' }}>
                {name}
              </Text>
            </Pressable>
          ))}
          <Text style={s.meta}>{matches.length} 曲</Text>
        </View>
        {message ? <Text style={s.error}>{message}</Text> : null}
      </View>
      <FlatList
        style={{ flex: 1 }}
        data={matches}
        keyExtractor={(t) => t.id}
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={
          !data.tracks.length ? (
            <View style={s.top}>
              <Text style={s.selected}>好きな曲を持ち歩こう</Text>
              <Text style={s.meta}>
                「＋
                MP3を追加」で端末の曲を選び、曲名をタップすると再生できます。
              </Text>
            </View>
          ) : (
            <Pressable
              onPress={() => {
                setFilter(0);
                setQuery('');
              }}
              style={s.top}
            >
              <Text style={s.title}>該当する曲がありません。条件をクリア</Text>
            </Pressable>
          )
        }
        renderItem={({ item, index }) => (
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected: item.id === data.id }}
            style={s.row}
            onPress={() => select(item.id)}
          >
            <Cover index={index} />
            <View style={{ flex: 1, gap: 4 }}>
              <Text
                style={[s.title, item.id === data.id && { color: mint }]}
                numberOfLines={1}
              >
                {item.title}
              </Text>
              <Text style={s.meta}>{item.artist}</Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={item.title + 'のお気に入り切替'}
              style={s.button}
              onPress={(event) => {
                event.stopPropagation();
                setData((d) => ({
                  ...d,
                  favorites: d.favorites.includes(item.id)
                    ? d.favorites.filter((id) => id !== item.id)
                    : [...d.favorites, item.id],
                }));
              }}
            >
              <Text style={{ color: mint, fontSize: 22 }}>
                {data.favorites.includes(item.id) ? '♥' : '♡'}
              </Text>
            </Pressable>
          </Pressable>
        )}
      />
      {mode && current && (
        <Transport
          key={generation}
          session={data}
          track={current}
          position={position}
          persist={persist}
          start={data.position}
          autoplay={generation > 0}
          step={step}
          toggleShuffle={() =>
            setData((d) => {
              const ids = d.tracks.map((t) => t.id);
              return {
                ...d,
                random: !d.random,
                order: d.random ? ids : shuffled(ids, d.id),
              };
            })
          }
          toggleRepeat={() =>
            setData((d) => ({
              ...d,
              repeat:
                d.repeat === 'off' ? 'all' : d.repeat === 'all' ? 'one' : 'off',
            }))
          }
        />
      )}
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <Library />
    </SafeAreaProvider>
  );
}
const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#0d1110' },
  top: { paddingHorizontal: 18, paddingTop: 12, gap: 8 },
  tag: { color: mint, fontWeight: '800', letterSpacing: 2, fontSize: 11 },
  heading: { color: 'white', fontSize: 24, fontWeight: '800' },
  between: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  search: {
    backgroundColor: '#242a27',
    borderRadius: 12,
    paddingHorizontal: 14,
    color: 'white',
    minHeight: 44,
  },
  add: {
    backgroundColor: mint,
    borderRadius: 24,
    paddingHorizontal: 13,
    minHeight: 44,
    justifyContent: 'center',
  },
  addText: { color: '#102519', fontWeight: '700', fontSize: 13 },
  filter: { minHeight: 40, justifyContent: 'center' },
  art: { width: 50, height: 50, overflow: 'hidden', borderRadius: 7 },
  ring: {
    position: 'absolute',
    width: 50,
    height: 50,
    borderRadius: 25,
    borderColor: '#141719',
    borderWidth: 2,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingVertical: 9,
    gap: 14,
  },
  title: { color: 'white', fontSize: 16, fontWeight: '600' },
  selected: {
    fontSize: 20,
    fontWeight: '800',
    color: 'white',
    marginVertical: 6,
  },
  meta: { color: '#aebeb6', fontSize: 13, fontVariant: ['tabular-nums'] },
  panel: {
    backgroundColor: '#1b332a',
    borderRadius: 20,
    padding: 16,
    margin: 10,
  },
  error: { color: '#ffbda9', fontSize: 13 },
  button: {
    minWidth: 44,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  play: { backgroundColor: mint, borderRadius: 28, width: 55, height: 55 },
});
