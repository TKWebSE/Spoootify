# Spoootify 0.2.0

自分のMP3を端末で聴くための試作プレイヤーです。手持ちのMP3を選んでください。

## Android と iOS

Node.js 24.3 以上の24系でリポジトリ直下から実行します。Windowsでは短いパスへの展開を推奨します。Windowsのパス長制限によりCMakeやNinjaが長いファイル名で失敗する場合があります。

```sh
cd mobile
npm ci
npm run check
npm test
```

- Android は Android Studio、SDK Platform 36、Build Tools 36、NDK 27.1.12297006、JDK 17 以上を準備し、ANDROID_HOME を設定して端末またはエミュレーターで `npm run android` を実行します。
- iOS は Mac に Xcode と CocoaPods を用意し、シミュレーターでは `npm run ios`、署名設定済みの実機では `npx expo run:ios --device` を実行します。OS のメディア操作はネイティブビルドで確認してください。
- `npx expo export --platform android --platform ios` はJSと音源のバンドル確認用です。

「＋ MP3を追加」で選んだファイルをアプリ専用領域にコピーします。曲名をタップすると再生します。ハートはお気に入りです。絞り込み中も再生順にはライブラリ全体を使います。再生位置を定期保存し、次の起動では自動再生せずに復帰します。アプリ削除でコピーと再生状態が消えます。原本を残してください。

実機で確認する項目は、曲末の自動送り、1曲・全曲反復、画面ロック中の再生と一時停止、イヤホン着脱、着信中断、再起動時の位置復元、破損MP3の後に別の曲を選べることです。音源を読み込めないときは別の曲を選んでください。

## PC とスマホブラウザ

リポジトリ直下で `npm start` を実行して http://127.0.0.1:5173 を開きます。テストは `node --test` です。単体HTMLは `node scripts/portable.js` で生成し、PCのブラウザで直接開けます。「＋ MP3を追加」で選んだ曲はページ内だけで再生し、サーバーに送信しません。再読み込み後は再選択が必要です。

### 同じ自宅Wi-FiでiPhoneから試す

1. Windows PCでNode.jsを使います。配布ZIPを展開し、Spoootify.html、phone.cjs、phone.cmd を同じフォルダに置きます。ソースから準備する場合は `node scripts/portable.js scripts/Spoootify.html` を実行します。
2. PCとiPhoneを信頼できる同じ自宅Wi-Fiに接続して、PCで phone.cmd を起動します。
3. 表示されたURLをiPhoneのSafariに入力します。ファイルを選ぶときはiPhoneの「ファイル」からMP3を選びます。PCから配信するのはプレイヤーのHTMLだけです。
4. 終了時はPC側で Ctrl+C を押します。URLは起動ごとに変わります。外部へのポート公開は不要です。ブラウザ版のバックグラウンド動作はOS・ブラウザに依存します。
