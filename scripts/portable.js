import { readFileSync, writeFileSync } from 'node:fs';
const read = (path) => readFileSync(path, 'utf8');
let js =
  read('src/queue.js').replaceAll('export function', 'function') +
  '\n' +
  read('src/main.js').replace(/^import .*;$/m, '');
const html = read('index.html')
  .replace(
    /<link rel="stylesheet"[^>]*>/,
    () => '<style>' + read('src/player.css') + '</style>',
  )
  .replace(
    /<script type="module"[^>]*><\/script>/,
    () => '<script>' + js + '</script>',
  );
writeFileSync(process.argv[2] || 'Spoootify.html', html);
