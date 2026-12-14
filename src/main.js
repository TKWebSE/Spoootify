// ブラウザでの起動処理。サンプルデータで初期画面を描画して #app に差し込む。
// 描画内容は render.js の純粋関数に任せ、ここでは DOM への反映だけを行う。
import { renderApp } from "./render.js";
import { sampleLibrary } from "./sample-data.js";

const root = document.getElementById("app");
if (root) {
  root.innerHTML = renderApp(sampleLibrary);
}
