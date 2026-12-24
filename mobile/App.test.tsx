import {
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react-native';
import { Library } from './App';
const mockPlay = jest.fn(),
  mockSeek = jest.fn(),
  mockLock = jest.fn(),
  mockSave = jest.fn();
const mockPlayer = {
  play: mockPlay,
  pause: jest.fn(),
  duration: 39,
  seekTo: mockSeek,
  setActiveForLockScreen: mockLock,
};
const mockStatus = {
  playing: false,
  isLoaded: true,
  currentTime: 0,
  duration: 39,
  didJustFinish: false,
};
jest.mock('expo-audio', () => ({
  useAudioPlayer: () => mockPlayer,
  useAudioPlayerStatus: () => mockStatus,
  setAudioModeAsync: async () => {},
}));
jest.mock('@react-native-community/slider', () => 'Slider');
jest.mock('./storage', () => ({
  restore: jest.fn(() => ({
    id: 'a',
    order: ['a', 'b'],
    tracks: [
      { id: 'a', title: 'Dusk', artist: 'Piano' },
      { id: 'b', title: 'Bloom', artist: 'Keys' },
    ],
    random: false,
    repeat: 'off',
    position: 5,
    favorites: [],
  })),
  importMusic: async () => ({
    added: [{ id: 'track-1.mp3', title: 'Local', artist: 'この端末' }],
    failed: 0,
  }),
  save: (v: unknown) => mockSave(v),
  source: (s: string) => s,
}));
jest.setTimeout(20000);
beforeEach(() => jest.clearAllMocks());
test('復帰時は自動再生せず、選曲で再生とロック画面を更新する', async () => {
  render(<Library />);
  await waitFor(() => expect(mockSeek).toHaveBeenCalledWith(5));
  expect(mockPlay).not.toHaveBeenCalled();
  fireEvent.press(screen.getByText('Bloom'));
  await waitFor(() => expect(mockPlay).toHaveBeenCalledTimes(1));
  expect(mockLock).toHaveBeenCalledWith(
    true,
    expect.objectContaining({ title: 'Bloom' }),
    expect.anything(),
  );
  fireEvent.press(screen.getByLabelText('前の曲'));
  await waitFor(() =>
    expect(screen.getByTestId('selection')).toHaveTextContent('Dusk'),
  );
});
test('追加後に端末の曲を選び、検索を解除できる', async () => {
  render(<Library />);
  fireEvent.press(screen.getByText('＋ MP3を追加'));
  fireEvent.press(await screen.findByText('Local'));
  await waitFor(() =>
    expect(screen.getByTestId('selection')).toHaveTextContent('Local'),
  );
  fireEvent.changeText(screen.getByLabelText('ライブラリ検索'), 'なし');
  fireEvent.press(screen.getByText(/条件をクリア/));
  expect(screen.getByText('3 曲')).toBeTruthy();
  expect(mockSave).toHaveBeenCalledWith(
    expect.objectContaining({ id: 'track-1.mp3' }),
  );
});

test('初回は空のライブラリに取り込み、再生ボタンで開始できる', async () => {
  const storage = jest.requireMock('./storage');
  storage.restore.mockReturnValue({
    id: '',
    order: [],
    tracks: [],
    random: false,
    repeat: 'off',
    position: 0,
    favorites: [],
  });
  render(<Library />);
  expect(screen.getByText('好きな曲を持ち歩こう')).toBeTruthy();
  fireEvent.press(screen.getByText('＋ MP3を追加'));
  await waitFor(() =>
    expect(screen.getByTestId('selection')).toHaveTextContent('Local'),
  );
  await screen.findByText('停止中');
  expect(mockPlay).not.toHaveBeenCalled();
  fireEvent.press(screen.getByLabelText('再生'));
  expect(mockPlay).toHaveBeenCalledTimes(1);
});
