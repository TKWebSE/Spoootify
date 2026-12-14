// 開発用の静的ファイルサーバー（依存パッケージなし）。
// ES Modules は file:// で直接開くとブラウザに読み込みを拒否されるため、HTTP で配信する。
//
// 使い方:
//   node scripts/serve.js                 → http://127.0.0.1:5173 （この PC からのみ）
//   HOST=0.0.0.0 node scripts/serve.js    → 同じ LAN のスマホ実機から確認したいとき
//   PORT=8080 node scripts/serve.js       → ポート変更
//
// 既定でローカルのみ待ち受けにしているのは、意図せず LAN に公開しないため。
import http from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

// 配信対象のルート（リポジトリ直下）。
export const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

// 配信を許可するパス。ルート直下の index.html と src/ 以下だけに絞り、
// .git や scripts などは返さない。
const ALLOWED = [/^\/index\.html$/, /^\/src\/[\w./-]+$/];

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
};

/**
 * 静的ファイルサーバーを作る（listen はしない）。テストからも使う。
 * @returns {http.Server}
 */
export function createServer() {
  return http.createServer(async (req, res) => {
    try {
      let urlPath = decodeURIComponent(new URL(req.url ?? "/", "http://localhost").pathname);
      if (urlPath === "/") urlPath = "/index.html";

      // ".." を含むパスや許可リスト外は 404 にする（ディレクトリトラバーサル対策）。
      const filePath = path.resolve(ROOT_DIR, "." + urlPath);
      const inRoot = filePath.startsWith(ROOT_DIR + path.sep);
      if (!inRoot || urlPath.includes("..") || !ALLOWED.some((re) => re.test(urlPath))) {
        res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
        res.end("Not Found");
        return;
      }

      const body = await readFile(filePath);
      const type = MIME[path.extname(filePath)] ?? "application/octet-stream";
      res.writeHead(200, { "Content-Type": type, "Cache-Control": "no-store" });
      res.end(body);
    } catch {
      // ファイルが存在しない場合など。
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Not Found");
    }
  });
}

// このファイルが直接実行されたときだけサーバーを起動する（テストから import した場合は起動しない）。
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const host = process.env.HOST || "127.0.0.1";
  const port = Number(process.env.PORT || 5173);
  createServer().listen(port, host, () => {
    console.log(`Spoootify UI: http://${host === "0.0.0.0" ? "<この PC の IP アドレス>" : host}:${port}/`);
  });
}
