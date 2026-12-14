# Spoootify

個人向けの音楽ライブラリ／プレイヤー（開発コードネーム）。現在は PC・スマホで表示できる UI の雛形だけがあります。

採用技術と選定理由は [docs/tech-decision.md](docs/tech-decision.md) にあります（状態: 提案・承認待ち）。

## 必要なもの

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
