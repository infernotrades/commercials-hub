#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const write = (file, text) => fs.writeFileSync(path.join(root, file), text);
const { title, publicUrl, basePath, updatedAt, items } = JSON.parse(read('catalog.json'));
const esc = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const media = file => 'media/' + file.path.split('/').map(encodeURIComponent).join('/');
const stamp = seconds => Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
const seen = new Set();

function source(item, format) {
  const file = item.files[format];
  const poster = `posters/${item.id}-${format}.jpg`;
  const input = path.join(root, 'media', file.path);
  const output = path.join(root, poster);
  fs.accessSync(input);
  if (!fs.existsSync(output) || process.argv.includes('--posters')) {
    execFileSync('ffmpeg', ['-v', 'error', '-nostdin', '-threads', '1', '-ss', String(file.posterAt ?? 2),
      '-i', input, '-an', '-frames:v', '1', '-threads', '1', '-q:v', '2', '-y', output], { windowsHide: true });
  }
  if (!fs.statSync(output).size) throw Error('Empty poster: ' + poster);
  const slow = item.files[format === 'wide' ? 'slowmoWide' : 'slowmoVertical'];
  if (slow) fs.accessSync(path.join(root, 'media', slow.path));
  return { src: media(file), poster, meta: file.meta, slow: slow && media(slow) };
}

fs.mkdirSync(path.join(root, 'posters'), { recursive: true });
const films = items.map(item => {
  if (!/^[a-z0-9_-]+$/i.test(item.id) || seen.has(item.id)) throw Error('Invalid or duplicate ID: ' + item.id);
  seen.add(item.id);
  const seconds = item.durationSeconds ?? Math.round(parseFloat(item.specs));
  if (!Number.isInteger(seconds) || seconds <= 0) throw Error('Missing duration for ' + item.id);
  return {
    id: item.id, title: item.displayTitle || item.title.replace(/ Commercial$/i, ''),
    duration: stamp(seconds), link: publicUrl + '/#' + item.id, specs: item.specs,
    vertical: source(item, 'vertical'), wide: source(item, 'wide')
  };
});

const rail = films.map(film => `<button class="film" data-film="${film.id}">
          <img src="${film.wide.poster}" width="320" height="180" alt="">
          <span>${esc(film.title)}</span><time>${film.duration}</time>
        </button>`).join('\n        ');
const fonts = ['bricolage-grotesque', 'manrope'].map(name => 'fonts/' + name + '-latin.woff2');
const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#0a0a0c">
  <link rel="manifest" href="manifest.webmanifest">
  <link rel="icon" href="icons/icon-192.png">
  <link rel="apple-touch-icon" href="icons/apple-touch-icon.png">
  ${fonts.map(url => `<link rel="preload" href="${url}" as="font" type="font/woff2" crossorigin>`).join('\n  ')}
  <title>${esc(title)}</title>
  <style>
${read('scripts/screen.css')}</style>
</head>
<body>
  <header>
    <div class="brand"><svg viewBox="0 0 32 24" aria-hidden="true"><path fill="currentColor" stroke="none" d="M0 22 8 2h5L5 22zm9 0 8-20h5l-8 20zm9 0 8-20h5l-8 20z"/></svg>${esc(title)}</div>
    <span>${films.length} ${films.length === 1 ? 'spot' : 'spots'}</span>
    <button id="install" hidden>Install</button>
  </header>
  <main>
    ${films.length ? `<section aria-labelledby="title">
      <div class="stage">
        <div class="frame">
          <video playsinline preload="none" poster="${films[0].vertical.poster}"></video>
          <button id="play" aria-label="Play">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" stroke="none" d="M7 4.8Q7 3 8.6 4L21 11.2q1.3.8 0 1.6L8.6 20Q7 21 7 19.2Z"/></svg>
          </button>
        </div>
        <div id="failure" hidden role="alert">Playback unavailable. <button id="retry">Try again</button></div>
      </div>
      <div class="caption">
        <h1 id="title" aria-live="polite">${esc(films[0].title)}</h1>
        <div class="formats" role="group" aria-label="Format">
          <button data-format="vertical"><svg viewBox="0 0 20 20" aria-hidden="true"><rect x="5.5" y="2" rx="1.5" width="9" height="16"/></svg>Vertical <span>9:16</span></button>
          <button data-format="wide"><svg viewBox="0 0 20 20" aria-hidden="true"><rect x="2" y="5.5" rx="1.5" width="16" height="9"/></svg>Wide <span>16:9</span></button>
        </div>
      </div>
      <div class="actions">
        <button id="share"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 12V2m-4 4 4-4 4 4M5 9H3v8h14V9h-2"/></svg><span aria-live="polite">Share</span></button>
        <a id="download" download><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 2v11m-4-4 4 4 4-4M3 14v3h14v-3"/></svg>Download</a>
        <details>
          <summary>Specs &amp; 0.5x Slow-Mo <svg viewBox="0 0 20 20" aria-hidden="true"><path d="m5 8 5 5 5-5"/></svg></summary>
          <div class="specs">
            <p id="meta"></p><p id="specs"></p>
            <a id="slowVertical" target="_blank" rel="noopener">Vertical 0.5x</a>
            <a id="slowWide" target="_blank" rel="noopener">Wide 0.5x</a>
          </div>
        </details>
      </div>
      <input id="link" readonly hidden aria-label="Copy this link">
    </section>
    <nav aria-label="Reel">
      <h2>Reel</h2>
      <div class="strip">
        ${rail}
      </div>
    </nav>` : '<h1>No spots available yet.</h1>'}
  </main>
  <script type="application/json" id="films">${JSON.stringify(films).replaceAll('<', '\\u003c')}</script>
  <script>
${read('scripts/player.js')}</script>
</body>
</html>
`;

const manifest = JSON.stringify({
  id: basePath + '/', name: title, short_name: title, start_url: basePath + '/', scope: basePath + '/',
  display: 'standalone', orientation: 'any', background_color: '#0a0a0c', theme_color: '#0a0a0c',
  icons: [192, 512].map(size => ({
    src: `${basePath}/icons/icon-${size}.png`, sizes: size + 'x' + size, type: 'image/png', purpose: 'any maskable'
  }))
}, null, 2) + '\n';

const assets = ['./', 'manifest.webmanifest', ...fonts, 'icons/icon-192.png', 'icons/icon-512.png',
  ...films.flatMap(f => [f.vertical.poster, f.wide.poster])];
const revision = createHash('sha256').update(html).update(manifest).digest('hex').slice(0, 12);
const sw = `const cacheName = 'commercials-hub-${revision}';
const assets = ${JSON.stringify(assets, null, 2)};
self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(assets)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys
    .filter(key => key.startsWith('commercials-hub-') && key !== cacheName)
    .map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || request.destination === 'video' || request.headers.has('range')) return;
  const key = request.mode === 'navigate' ? './' : request;
  event.respondWith(fetch(request).catch(() => caches.match(key, { cacheName })));
});
`;

const mdLines = [
  '# ' + title, '', '[Watch the reel](' + publicUrl + '/)', '',
  '[JSON catalog](' + publicUrl + '/catalog.json)', '', 'Updated ' + updatedAt, ''
];
for (const [index, item] of items.entries()) {
  const film = films[index];
  mdLines.push(`## [${film.title}](${film.link}) (${item.version})`, '',
    '- Scores: ' + item.scoresSummary, '- Specs: ' + item.specs);
  if (item.notes) mdLines.push('- Notes: ' + item.notes);
  for (const format of ['vertical', 'wide']) {
    const file = film[format];
    mdLines.push(`- [${format} MP4](${publicUrl}/${file.src})` +
      (file.slow ? ` · [0.5x Slow-Mo](${publicUrl}/${file.slow})` : '') +
      ` · [Poster](${publicUrl}/${file.poster})`,
      '  - SHA-256: `' + item.files[format].sha256 + '`');
  }
  mdLines.push('');
}
write('index.html', html);
write('manifest.webmanifest', manifest);
write('sw.js', sw);
write('FINAL-VIDEOS-INDEX.md', mdLines.join('\n'));
write('.nojekyll', '');
console.log('BUILT_HUB items=' + films.length);
