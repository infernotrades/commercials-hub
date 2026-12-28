#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const CATALOG_PATH = path.join(ROOT, 'catalog.json');

const catalog = JSON.parse(fs.readFileSync(CATALOG_PATH, 'utf8'));
const publicUrl = String(catalog.publicUrl || 'https://infernotrades.github.io/commercials-hub').replace(/\/+$/, '');
const basePath = String(catalog.basePath || '/commercials-hub').replace(/\/+$/, '');
const items = catalog.items || [];

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderCard(item, kind) {
  const f = item.files?.[kind];
  if (!f?.path) return '';
  const isVert = kind === 'vertical';
  const slow = isVert ? item.files?.slowmoVertical : item.files?.slowmoWide;
  const mediaUrl = `media/${encodeURI(f.path)}`;
  const slowUrl = slow?.path ? `media/${encodeURI(slow.path)}` : '';
  return `
    <article class="card">
      <div class="card-head">
        <h3>${esc(f.label || (isVert ? 'Vertical (1080×1920)' : 'Wide (1920×1080)'))}</h3>
        <span class="score">${esc(f.score || item.badge)}</span>
      </div>
      <video class="${isVert ? 'vertical' : ''}" controls playsinline preload="metadata" src="${esc(mediaUrl)}"></video>
      <div class="meta">
        <span>${esc(f.meta || '')}</span>
        <div class="actions">
          ${slowUrl ? `<a class="btn subtle" href="${esc(slowUrl)}" target="_blank" rel="noopener">0.5× Slow-Mo</a>` : ''}
          <a class="btn" href="${esc(mediaUrl)}" download>Download MP4</a>
        </div>
      </div>
    </article>`;
}

function renderSection(item) {
  const shareUrl = `${publicUrl}/#${item.id}`;
  return `
    <section class="project featured" id="${esc(item.id)}">
      <div class="proj-head">
        <div>
          <h2>★ ${esc(item.title)} — ${esc(item.version)}</h2>
          <div class="proj-meta">${esc(item.specs)}</div>
        </div>
        <div class="proj-right">
          <button class="btn subtle copy-section" type="button" data-copy="${esc(shareUrl)}">Share Link</button>
          <span class="badge">${esc(item.badge)}</span>
        </div>
      </div>
      ${item.notes ? `<p class="compare-note">${esc(item.notes)}</p>` : ''}
      <div class="grid">
        ${renderCard(item, 'vertical')}
        ${renderCard(item, 'wide')}
      </div>
    </section>`;
}

const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
  <meta name="theme-color" content="#0b0e14" />
  <meta name="apple-mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
  <meta name="apple-mobile-web-app-title" content="Commercials" />
  <link rel="manifest" href="manifest.webmanifest" />
  <link rel="icon" type="image/png" sizes="192x192" href="icons/icon-192.png" />
  <link rel="apple-touch-icon" sizes="180x180" href="icons/apple-touch-icon.png" />
  <title>${esc(catalog.title || 'Approved Commercials Hub')}</title>
  <style>
    :root {
      --bg: #0b0e14;
      --surface: #141923;
      --surface-2: #1b2230;
      --border: #273145;
      --text: #f3f6fb;
      --muted: #9aa6ba;
      --ok-bg: rgba(34, 197, 94, 0.14);
      --ok-bd: rgba(34, 197, 94, 0.42);
      --ok-txt: #86efac;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif;
      background: radial-gradient(circle at 20% 0%, #192234 0%, var(--bg) 52%);
      color: var(--text);
      line-height: 1.5;
      padding: 24px 16px 64px;
    }
    main { max-width: 1160px; margin: 0 auto; }
    header.hero {
      display: flex; flex-wrap: wrap; justify-content: space-between;
      align-items: flex-end; gap: 16px;
      padding-bottom: 20px; border-bottom: 1px solid var(--border); margin-bottom: 20px;
    }
    .badge {
      display: inline-block; background: var(--ok-bg); color: var(--ok-txt);
      border: 1px solid var(--ok-bd); border-radius: 999px;
      padding: 4px 12px; font-size: 12px; font-weight: 700; letter-spacing: 0.04em;
    }
    h1 { margin: 10px 0 6px; font-size: clamp(24px, 4vw, 34px); letter-spacing: -0.02em; }
    p.sub { margin: 0; color: var(--muted); font-size: 14px; max-width: 74ch; }
    .hero-actions, .actions, .proj-right { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
    a.btn, button.btn {
      color: #f8fafc; text-decoration: none; background: var(--surface-2);
      border: 1px solid var(--border); border-radius: 10px;
      padding: 7px 13px; font-size: 13px; font-weight: 600; cursor: pointer;
      font-family: inherit;
    }
    button.btn.primary {
      background: var(--ok-bg); border-color: var(--ok-bd); color: var(--ok-txt);
    }
    button.btn.primary:hover { background: rgba(34, 197, 94, 0.24); border-color: rgba(74, 222, 128, 0.65); }
    a.btn.subtle, button.btn.subtle { background: transparent; color: #cbd5e1; }
    a.btn:hover, button.btn:hover { background: #263147; border-color: #3d4d6d; }
    .install-tip {
      margin: 0 0 18px; padding: 11px 14px; border-radius: 12px;
      background: rgba(96, 165, 250, 0.10); border: 1px solid rgba(96, 165, 250, 0.34);
      color: #dbeafe; font-size: 13px;
    }
    .toolbar {
      display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center;
      gap: 12px; margin-bottom: 22px;
    }
    nav.jump { display: flex; flex-wrap: wrap; gap: 8px; }
    nav.jump a {
      color: var(--ok-txt); text-decoration: none; background: var(--ok-bg);
      border: 1px solid var(--ok-bd); border-radius: 999px;
      padding: 6px 14px; font-size: 13px; font-weight: 600;
    }
    nav.jump a:hover { background: rgba(34, 197, 94, 0.24); }
    section.project {
      background: rgba(20, 25, 35, 0.74); border: 1px solid var(--ok-bd);
      border-radius: 20px; padding: 20px; margin-bottom: 24px;
      box-shadow: 0 0 0 1px rgba(34, 197, 94, 0.18), 0 18px 42px rgba(0, 0, 0, 0.35);
    }
    .proj-head {
      display: flex; flex-wrap: wrap; justify-content: space-between;
      align-items: center; gap: 10px; margin-bottom: 14px;
    }
    .proj-head h2 { margin: 0; font-size: 21px; }
    .proj-meta { color: var(--muted); font-size: 13px; margin-top: 2px; }
    .compare-note {
      margin: 0 0 14px; padding: 10px 14px; border-radius: 12px; font-size: 13px;
      background: rgba(34, 197, 94, 0.08); border: 1px solid rgba(34, 197, 94, 0.25); color: #dcfce7;
    }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 18px; align-items: start; }
    .card { background: var(--surface); border: 1px solid var(--border); border-radius: 14px; padding: 14px; }
    .card-head { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; margin-bottom: 10px; }
    .card h3 { margin: 0; font-size: 16px; }
    .score { color: var(--ok-txt); font-weight: 700; font-size: 14px; white-space: nowrap; }
    video { width: 100%; border-radius: 10px; background: #000; display: block; }
    video.vertical { max-height: 74vh; object-fit: contain; }
    .meta {
      margin-top: 10px; display: flex; justify-content: space-between;
      align-items: center; flex-wrap: wrap; gap: 8px; font-size: 13px; color: var(--muted);
    }
    .hidden { display: none !important; }
    footer.foot {
      margin-top: 28px; padding: 14px 18px; border-radius: 14px;
      background: var(--surface); border: 1px dashed var(--border);
      color: var(--muted); font-size: 13px;
    }
    footer.foot strong { color: var(--text); }
  </style>
</head>
<body>
  <main>
    <header class="hero">
      <div>
        <span class="badge">GLOBAL CDN · ${items.length} 60 FPS APPROVED · ALWAYS ONLINE</span>
        <h1>${esc(catalog.title || 'Approved Commercials Hub')}</h1>
        <p class="sub">${esc(catalog.subtitle || '')}</p>
      </div>
      <div class="hero-actions">
        <button class="btn primary" id="installBtn" type="button">+ Install App</button>
        <button class="btn subtle" id="copyBtn" type="button">Copy Hub Link</button>
        <a class="btn" href="FINAL-VIDEOS-INDEX.md">Markdown Index</a>
        <a class="btn subtle" href="catalog.json">JSON</a>
      </div>
    </header>

    <div class="install-tip hidden" id="installTip">
      <strong>Pin for 1-tap access anywhere:</strong> On Android Chrome tap <strong>⋮ → Add to Home screen / Install app</strong>. On desktop Chrome/Edge click the <strong>Install</strong> icon in the address bar.
    </div>

    <div class="toolbar">
      <nav class="jump" aria-label="Jump to commercial">
        ${items.map((i) => `<a href="#${esc(i.id)}">★ ${esc(i.shortLabel || i.title)}</a>`).join('')}
      </nav>
    </div>

    ${items.map(renderSection).join('')}

    <footer class="foot">
      <strong>Always-On Hosting:</strong> Hosted statically on GitHub Pages global CDN — works from any phone or computer with zero VPN or local server dependency. Updated <code>${esc(catalog.updatedAt || '')}</code>.
    </footer>
  </main>
  <script>
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(() => {});
    }

    let deferredPrompt = null;
    const installBtn = document.getElementById('installBtn');
    const installTip = document.getElementById('installTip');
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
    if (isStandalone && installBtn) installBtn.classList.add('hidden');

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredPrompt = e;
      if (installBtn) installBtn.classList.remove('hidden');
    });
    window.addEventListener('appinstalled', () => {
      deferredPrompt = null;
      if (installBtn) installBtn.classList.add('hidden');
      if (installTip) installTip.classList.add('hidden');
    });
    if (installBtn) {
      installBtn.addEventListener('click', async () => {
        if (deferredPrompt) {
          deferredPrompt.prompt();
          await deferredPrompt.userChoice.catch(() => {});
          deferredPrompt = null;
        } else if (installTip) {
          installTip.classList.toggle('hidden');
        }
      });
    }

    async function copyText(btn, text, fallbackLabel) {
      try {
        await navigator.clipboard.writeText(text);
        const prev = btn.textContent;
        btn.textContent = 'Copied!';
        setTimeout(() => { btn.textContent = prev; }, 1500);
      } catch {
        btn.textContent = fallbackLabel || text;
      }
    }

    const copyBtn = document.getElementById('copyBtn');
    if (copyBtn) {
      copyBtn.addEventListener('click', () => copyText(copyBtn, '${esc(publicUrl)}/', 'Copy Hub Link'));
    }
    document.querySelectorAll('.copy-section').forEach((btn) => {
      btn.addEventListener('click', () => copyText(btn, btn.dataset.copy, 'Share Link'));
    });
  </script>
</body>
</html>
`;

const manifest = JSON.stringify(
  {
    id: `${basePath}/`,
    name: 'Commercials Hub',
    short_name: 'Commercials',
    description: 'Always-on 60 fps Approved Commercials screening library',
    start_url: `${basePath}/`,
    scope: `${basePath}/`,
    display: 'standalone',
    orientation: 'any',
    background_color: '#0b0e14',
    theme_color: '#0b0e14',
    icons: [
      { src: `${basePath}/icons/icon-192.png`, sizes: '192x192', type: 'image/png', purpose: 'any maskable' },
      { src: `${basePath}/icons/icon-512.png`, sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
    ],
  },
  null,
  2
) + '\n';

const swJs = `self.addEventListener('install', () => {
  self.skipWaiting();
});
self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});
`;

const mdLines = [
  `# ${catalog.title || 'Approved Commercials Hub'}`,
  '',
  `- **Always-On Screening Hub (Global CDN, Installable Phone/Desktop App):** **${publicUrl}/**`,
  `- **Live JSON Catalog:** ${publicUrl}/catalog.json`,
  `- **Last Updated:** \`${catalog.updatedAt || ''}\``,
  '',
  '---',
  '',
  `## ★ 60 fps Cinema-Smooth Approved (${items.length})`,
  '',
];

for (const item of items) {
  mdLines.push(`### ${item.title} — \`${item.version}\` (${item.badge})`);
  mdLines.push(`- **Scores:** ${item.scoresSummary}`);
  mdLines.push(`- **Specs:** ${item.specs}`);
  if (item.notes) mdLines.push(`- **Notes:** ${item.notes}`);
  mdLines.push(`- **Watch Section:** ${publicUrl}/#${item.id}`);
  if (item.files?.vertical?.path) mdLines.push(`- **Vertical MP4 (1080×1920 @ 60 fps):** ${publicUrl}/media/${item.files.vertical.path}`);
  if (item.files?.wide?.path) mdLines.push(`- **Wide MP4 (1920×1080 @ 60 fps):** ${publicUrl}/media/${item.files.wide.path}`);
  if (item.files?.slowmoVertical?.path) mdLines.push(`- **0.5× Slow-Mo (Vertical):** ${publicUrl}/media/${item.files.slowmoVertical.path}`);
  if (item.files?.slowmoWide?.path) mdLines.push(`- **0.5× Slow-Mo (Wide):** ${publicUrl}/media/${item.files.slowmoWide.path}`);
  mdLines.push(`- **SHA-256:** Vertical \`${item.files?.vertical?.sha256 || 'n/a'}\` · Wide \`${item.files?.wide?.sha256 || 'n/a'}\``);
  mdLines.push('');
}

fs.writeFileSync(path.join(ROOT, 'index.html'), html, 'utf8');
fs.writeFileSync(path.join(ROOT, 'manifest.webmanifest'), manifest, 'utf8');
fs.writeFileSync(path.join(ROOT, 'sw.js'), swJs, 'utf8');
fs.writeFileSync(path.join(ROOT, 'FINAL-VIDEOS-INDEX.md'), mdLines.join('\n'), 'utf8');
fs.writeFileSync(path.join(ROOT, '.nojekyll'), '', 'utf8');
console.log(`BUILT_HUB items=${items.length}`);
