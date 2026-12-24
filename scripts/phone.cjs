// Serve only the portable player to phones on a trusted home LAN.
const http = require('node:http');
const { randomBytes } = require('node:crypto');
const { networkInterfaces } = require('node:os');
const path = require('node:path');
const html = require('node:fs').readFileSync(
  path.join(__dirname, 'Spoootify.html'),
);
const url = '/' + randomBytes(10).toString('hex');
const addresses = Object.values(networkInterfaces())
  .flat()
  .filter(
    (i) =>
      i.family === 'IPv4' &&
      /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(i.address),
  );
if (!addresses.length) {
  console.error('Connect this PC to your home Wi-Fi and try again.');
  process.exit(1);
}
console.log(
  'Open one of these addresses in Safari on the same home Wi-Fi. Press Ctrl+C to stop.',
);
for (const { address } of addresses) {
  const server = http.createServer((req, res) => {
    if (req.method !== 'GET' || req.url !== url) {
      res.writeHead(404);
      res.end();
      return;
    }
    res.writeHead(200, {
      'Content-Type': 'text/html; charset=utf-8',
      'Referrer-Policy': 'no-referrer',
      'Cache-Control': 'no-store',
    });
    res.end(html);
  });
  server.on('error', (err) => console.error(err.message));
  server.listen(0, address, () =>
    console.log('http://' + address + ':' + server.address().port + url),
  );
}
