import { createHash } from 'node:crypto';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join, relative } from 'node:path';

// Build a revisioned precache from actual Vite output, including bundled fonts.
const root = 'dist';
async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const nested = await Promise.all(entries.map(entry => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? walk(path) : [path];
  }));
  return nested.flat();
}
const files = (await walk(root)).filter(file => !/(^|[/\\])sw\.js$|\.map$/.test(file)).sort();
const hash = createHash('sha256');
for (const file of files) { hash.update(file); hash.update(await readFile(file)); }
const urls = files.map(file => '/' + relative(root, file).split('\\').join('/'));
if (!urls.includes('/index.html')) throw new Error('Vite build missing index.html');
const cacheName = 'password-game-' + hash.digest('hex').slice(0, 16);
const source = `const CACHE = ${JSON.stringify(cacheName)};
const ASSETS = ${JSON.stringify(urls)};
const ASSET_SET = new Set(ASSETS);
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS)));
  // Do not force a new worker to take over a running match.
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) {
      if (name.startsWith('password-game-') && name !== CACHE) await caches.delete(name);
    }
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (request.mode === 'navigate' && ['/', '/index.html', '/spectator.html'].includes(url.pathname)) {
    const page = url.pathname === '/spectator.html' ? '/spectator.html' : '/index.html';
    event.respondWith(caches.open(CACHE).then(async cache => (await cache.match(page)) || fetch(request)));
  } else if (ASSET_SET.has(url.pathname) && !url.search) {
    event.respondWith(caches.open(CACHE).then(async cache => (await cache.match(request)) || fetch(request)));
  }
});\n`;
await writeFile(join(root, 'sw.js'), source);
console.log('Generated offline worker for', urls.length, 'built files.');
