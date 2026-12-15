# Spoootify

個人向け音楽ライブラリの開発版です。PC の Web 版と Android・iOS アプリは同じ自作サンプル曲を使います。音声再生は #25 で実装予定です。

[技術選定の記録](docs/tech-decision.md)

## Android・iOS アプリ

Node.js 24.3 以降の 24 系と npm を使います。リポジトリ直下から実行してください。共有データのため `mobile/` の隣に `src/` が必要です。

```sh
cd mobile
npm ci
npm run check
npm test
```

| 環境 | 起動手順 |
|---|---|
| Android | Android Studio、JDK 17 以上、SDK Platform 36、Build Tools 36、NDK 27.1.12297006 を用意します。ANDROID_HOME を設定し、エミュレーターを起動するか USB デバッグを許可した端末を接続し、`npm run android` を実行します。 |
| iOS | macOS で Xcode と CocoaPods を用意し、iPhone シミュレーターで `npm run ios` を実行します。実機の場合は Xcode の署名設定後に `npx expo run:ios --device` を使います。 |

初回にネイティブプロジェクトが自動生成されます。動作確認の対象は Android 16（API 36）と iOS 18 以降です。最低対応バージョンは実機検証後に決めます。アプリ識別子は開発用の仮設定です。

両方で「ライブラリ」に4曲が出ること、「お気に入り」で2曲に絞れること、Late Train Home を選ぶと下部が更新されることを確認してください。検索で該当曲がない場合は「条件をクリア」で戻れます。

`npx expo export --platform android --platform ios` で両OSの JavaScript バンドルを検証できます。端末へのインストールと起動は別途確認します。

## Web 版の準備（リポジトリ直下）

- [Node.js](https://nodejs.org/) 20 以上（`node -v` で確認）
- Web ブラウザ（Chrome / Edge / Firefox / Safari）

依存パッケージはないので、`npm install` は不要です。

## 起動手順

```sh
git clone https://github.com/TKWebSE/Spoootify.git
cd Spoootify
npm start
```

ターミナルに `Spoootify UI: http://127.0.0.1:5173/` と出たら、ブラウザでその URL を開きます。止めるときは `Ctrl + C` を押します。

### PC 幅で表示する

ブラウザのウィンドウ幅を 768px 以上にして開きます。左にサイドバーが出れば PC レイアウトです。

### スマホ幅で表示する

次のどちらかで確認します。

1. **PC のブラウザで確認する。** 開発者ツールを開き（F12）、デバイス表示を切り替えます（Chrome / Edge は `Ctrl + Shift + M`）。幅 390px などのスマホサイズを選びます。画面下部にタブバーと再生バーが出ればスマホレイアウトです。
2. **スマホ実機で確認する。** PC とスマホを同じ LAN につなぎ、PC で次のように起動します。スマホのブラウザで `http://<PC の IP アドレス>:5173/` を開きます。

   ```sh
   # macOS / Linux
   HOST=0.0.0.0 npm start
   # Windows (PowerShell)
   $env:HOST="0.0.0.0"; npm start
   ```

   LAN 内のほかの端末からも見える状態になります。確認が終わったら止めてください。ファイアウォールの許可を求められることがあります。

ポートを変えたいときは、環境変数 `PORT` で指定します（例: `PORT=8080 npm start`）。

## テスト

```sh
npm test
```

Node 標準のテストランナー（`node --test`）で `test/` 以下を実行します。初期画面の描画、HTML エスケープ、PC・スマホ幅の設定、開発サーバーの配信を確認します。

## ディレクトリ構成

```
index.html            初期画面の HTML
src/main.js           ブラウザでの起動処理
src/render.js         初期画面の描画（データ → HTML の純粋関数）
src/sample-data.js    自作のサンプルデータ
src/styles.css        スタイル（スマホ基本、768px 以上で PC レイアウト）
scripts/serve.js      開発用の静的サーバー
test/                 テスト
docs/tech-decision.md 技術選定記録
```
