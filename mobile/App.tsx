import { useState } from 'react';
import { Pressable, ScrollView, StatusBar, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { sampleTracks, samplePlaylists } from '../src/sample-data';

const colors = ['#ec8059', '#b792ef', '#448baf', '#a5bf72'];
const green = '#93f2b1';

function Cover({ index, size }: { index: number; size: number }) {
  return (
    <View accessible={false} style={{ width: size, height: size, overflow: 'hidden',
      backgroundColor: colors[index % colors.length], borderRadius: size / 9 }}>
      {[0, 1, 2, 3, 4].map(i => (
        <View key={i} style={{ position: 'absolute', width: size, height: size,
          top: size * (index % 2 ? -0.3 : 0.16), left: size * (i * 0.12 - 0.22),
          borderRadius: size, borderColor: '#141719', borderWidth: size * 0.045 }} />
      ))}
    </View>
  );
}

export function Library() {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('');
  const [selected, setSelected] = useState(sampleTracks[0]);
  const playlist = samplePlaylists.find(p => p.id === filter);
  const matches = sampleTracks.filter(t =>
    (!playlist || playlist.trackIds.includes(t.id)) &&
    [t.title, t.artist, t.album].some(value => value.toLowerCase().includes(query.trim().toLowerCase()))
  );
  return (
    <SafeAreaView style={s.screen}>
      <StatusBar barStyle="light-content" />
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={s.content}>
        <Text style={s.brand}>SPOOOTIFY   /   DEMO</Text>
        <Text accessibilityRole="header" style={s.heading}>ライブラリ</Text>
        <TextInput style={s.search} accessibilityLabel="ライブラリ検索" placeholder="曲・アーティスト・アルバム"
          placeholderTextColor="#a8afac" value={query} onChangeText={setQuery} autoCorrect={false} />
        <View style={s.filters}>
          {[{ id: '', name: 'すべて' }, ...samplePlaylists].map(p => (
            <Pressable accessibilityRole="button" accessibilityState={{ selected: filter === p.id }}
              key={p.id} onPress={() => setFilter(p.id)} style={[s.chip, filter === p.id && s.active]}>
              <Text style={{ color: filter === p.id ? '#102016' : 'white' }}>{p.name.replace('（サンプル）', '')}</Text>
            </Pressable>
          ))}
        </View>
        <Text style={s.meta}>{matches.length} 曲</Text>
        {matches.map(t => (
          <Pressable accessibilityRole="button" key={t.id} onPress={() => setSelected(t)}
            accessibilityState={{ selected: selected.id === t.id }}
            style={({ pressed }) => [s.row, pressed && { opacity: 0.6 }]}>
            <Cover index={sampleTracks.indexOf(t)} size={56} />
            <View style={s.detail}>
              <Text numberOfLines={1} style={[s.title, selected.id === t.id && { color: green }]}>{t.title}</Text>
              <Text numberOfLines={1} style={s.meta}>{t.artist}</Text>
            </View>
            <Text style={s.meta}>{Math.floor(t.durationSec / 60)}:{String(t.durationSec % 60).padStart(2, '0')}</Text>
          </Pressable>
        ))}
        {!matches.length && <Pressable accessibilityRole="button" style={s.chip}
          onPress={() => { setFilter(''); setQuery(''); }}>
          <Text style={s.title}>該当する曲がありません。条件をクリア</Text>
        </Pressable>}
      </ScrollView>
      <View style={[s.row, s.preview]}>
        <Cover index={sampleTracks.indexOf(selected)} size={64} />
        <View style={s.detail}>
          <Text style={s.brand}>選択中 ・ 試聴なし</Text>
          <Text testID="selection" numberOfLines={1} style={s.title}>{selected.title}</Text>
          <Text numberOfLines={1} style={s.meta}>{selected.album}</Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

export default function App() {
  return <SafeAreaProvider><Library /></SafeAreaProvider>;
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#0e1110' },
  content: { padding: 20, paddingTop: 30, gap: 15 },
  brand: { color: green, fontWeight: '800', letterSpacing: 2, fontSize: 11 },
  heading: { color: 'white', fontSize: 30, fontWeight: '800' },
  search: { color: 'white', backgroundColor: '#242826', borderRadius: 12, paddingHorizontal: 16, minHeight: 50 },
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 14, minHeight: 44, justifyContent: 'center', borderRadius: 24, backgroundColor: '#272b29' },
  active: { backgroundColor: green },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  title: { color: 'white', fontWeight: '700', fontSize: 16 },
  meta: { color: '#b0b9b4', fontSize: 13, fontVariant: ['tabular-nums'] },
  detail: { flex: 1, gap: 4 },
  preview: { backgroundColor: '#20352e', margin: 12, padding: 12, borderRadius: 14 },
});
