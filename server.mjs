import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 3000);

const ASSETS = [
  { name: 'prop_partner_porch_base.png', size: '512x512', anchor: 'bottom-center', group: 'F07' },
  { name: 'partner_drone_base.png', size: '320x320', anchor: 'bottom-center', group: 'F07' },
  { name: 'partner_toaster_base.png', size: '320x320', anchor: 'bottom-center', group: 'F07' },
  { name: 'partner_sleep_zzz_part.png', size: '768x256 (3x1)', anchor: 'center', group: 'F07' },
  { name: 'prop_solar_breaker_base.png', size: '256x256', anchor: 'bottom-center', group: 'Z2+' },
  { name: 'prop_cable_manhole_base.png', size: '256x256', anchor: 'center', group: 'Z2+' },
  { name: 'prop_old_pc95_base.png', size: '512x512', anchor: 'bottom-center', group: 'Z2+' },
  { name: 'prop_sliding_cabinet_base.png', size: '512x512', anchor: 'bottom-center', group: 'Z2+' },
  { name: 'prop_station_pads_base.png', size: '512x512', anchor: 'bottom-center', group: 'Z2+' }
];

const MIME = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.md': 'text/markdown; charset=utf-8',
  '.zip': 'application/zip',
  '.html': 'text/html; charset=utf-8'
};

function renderIndex() {
  const cards = ASSETS.map((a) => `
    <article class="card">
      <div class="stage bg-check">
        <img src="/assets/sprites/props/${a.name}" alt="${a.name}" />
      </div>
      <div class="meta">
        <strong>${a.name}</strong>
        <span>${a.group} · ${a.size} · ${a.anchor}</span>
        <a href="/assets/sprites/props/${a.name}" download>Tải PNG</a>
      </div>
    </article>
  `).join('');

  return `<!doctype html>
<html lang="vi">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Prompt 91 — Preview 9 Sprite PNG RGBA</title>
  <style>
    :root { --ink: #2F262A; --cream: #EFE8D8; --dark: #353B40; --teal: #6B9A8E; }
    * { box-sizing: border-box; }
    body { margin: 0; font-family: system-ui, -apple-system, sans-serif; background: #F6F1E4; color: var(--ink); padding: 24px; }
    header { display: flex; flex-wrap: wrap; gap: 12px; align-items: center; justify-content: space-between; margin-bottom: 20px; border-bottom: 2px solid var(--ink); padding-bottom: 14px; }
    h1 { margin: 0; font-size: 20px; }
    .actions { display: flex; flex-wrap: wrap; gap: 8px; }
    button, .btn { border: 2px solid var(--ink); background: var(--cream); color: var(--ink); padding: 8px 12px; border-radius: 8px; font-weight: 600; cursor: pointer; text-decoration: none; font-size: 13px; }
    .btn-primary { background: var(--teal); color: #F6F1E4; }
    .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 16px; }
    .card { border: 2px solid var(--ink); border-radius: 10px; overflow: hidden; background: #fff; display: flex; flex-direction: column; }
    .stage { height: 220px; display: flex; align-items: center; justify-content: center; padding: 12px; }
    .stage img { max-width: 100%; max-height: 100%; object-fit: contain; }
    .bg-dark { background: #353B40; }
    .bg-cream { background: #EFE8D8; }
    .bg-check { background-color: #d8d8d8; background-image: linear-gradient(45deg, #bdbdbd 25%, transparent 25%), linear-gradient(-45deg, #bdbdbd 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #bdbdbd 75%), linear-gradient(-45deg, transparent 75%, #bdbdbd 75%); background-size: 20px 20px; background-position: 0 0, 0 10px, 10px -10px, -10px 0; }
    .meta { padding: 10px 12px; border-top: 2px solid var(--ink); background: var(--cream); display: flex; flex-direction: column; gap: 4px; font-size: 12px; }
    .meta a { color: var(--ink); font-weight: 700; margin-top: 2px; }
  </style>
</head>
<body>
  <header>
    <h1>Prompt 91 — 9 Sprite PNG RGBA (Sắt Vụn Tiến Hóa v3.0)</h1>
    <div class="actions">
      <button type="button" onclick="setBg('bg-check')">Nền Caro Alpha</button>
      <button type="button" onclick="setBg('bg-dark')">Nền #353B40</button>
      <button type="button" onclick="setBg('bg-cream')">Nền #EFE8D8</button>
      <a class="btn" href="/bao_cao_prompt_91.md" target="_blank">Xem Báo Cáo</a>
      <a class="btn btn-primary" href="/prompt_91_nop_bai.zip" download>Tải ZIP Nộp Bài</a>
    </div>
  </header>
  <main class="grid">${cards}</main>
  <script>
    function setBg(cls) {
      document.querySelectorAll('.stage').forEach((el) => {
        el.className = 'stage ' + cls;
      });
    }
  </script>
</body>
</html>`;
}

const server = http.createServer((req, res) => {
  const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);

  if (urlPath === '/' || urlPath === '/index.html') {
    res.writeHead(200, { 'Content-Type': MIME['.html'] });
    res.end(renderIndex());
    return;
  }

  const safePath = path.normalize(urlPath).replace(/^(\.\.[/\\])+/, '');
  const fullPath = path.resolve(__dirname, '.' + safePath);
  if (!fullPath.startsWith(__dirname + path.sep)) {
    res.writeHead(403, { 'Content-Type': 'text/plain' });
    res.end('Forbidden');
    return;
  }

  fs.stat(fullPath, (err, stat) => {
    if (err || !stat.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('Not Found');
      return;
    }
    const ext = path.extname(fullPath).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
    fs.createReadStream(fullPath).pipe(res);
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Prompt 91 preview server listening on http://0.0.0.0:${PORT}`);
});
