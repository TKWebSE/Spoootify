import { fireEvent, render, screen } from '@testing-library/react-native';
import { Library } from './App';

test('初期表示から絞り込み、別の曲を選択できる', () => {
  render(<Library />);
  expect(screen.getByText('4 曲')).toBeTruthy();
  fireEvent.press(screen.getByText('お気に入り'));
  expect(screen.getByText('2 曲')).toBeTruthy();
  expect(screen.queryByText('Paper Lanterns')).toBeNull();
  fireEvent.press(screen.getByText('Late Train Home'));
  expect(screen.getByTestId('selection')).toHaveTextContent('Late Train Home');
});

test('曲検索とゼロ件からの復帰', () => {
  render(<Library />);
  const field = screen.getByLabelText('ライブラリ検索');
  fireEvent.changeText(field, ' ORBIT ');
  expect(screen.getByText('1 曲')).toBeTruthy();
  fireEvent.changeText(field, 'なし');
  fireEvent.press(screen.getByText(/条件をクリア/));
  expect(screen.getByText('4 曲')).toBeTruthy();
});
