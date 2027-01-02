/* 잠근 자료를 풀어 주는 부분. 로그인하면 서버가 준 열쇠로 m/…(파일 이름표. 이름은 열쇠에서 뽑아, 열쇠를 바꾸는 동안 옛것과 새것을 함께 둘 수 있다)을 열고, 프로그램이 부르는 파일을 그때그때 a/에서 받아 풀어 준다.
   열쇠와 이름표는 이 브라우저(IndexedDB)에 두고 로그아웃하면 지운다. 받은 파일은 잠긴 채로 보관한다(이름이 내용마다 달라 늘 최신) */
'use strict';
const ROOT = new URL('./', self.location).href, BOX = 'gongo-a', T = { js: 'text/javascript', css: 'text/css', html: 'text/html', jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp', svg: 'image/svg+xml', json: 'application/json', mp3: 'audio/mpeg', pdf: 'application/pdf' };
let S = null;
const db = () => new Promise((ok, no) => { const r = indexedDB.open('gongo-key', 1); r.onupgradeneeded = () => r.result.createObjectStore('k'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const tx = async (mode, f) => { const d = await db(); try { return await new Promise((ok, no) => { const t = d.transaction('k', mode), q = f(t.objectStore('k')); t.oncomplete = () => ok(q && q.result); t.onerror = t.onabort = () => no(t.error); }); } finally { d.close(); } };
const open = async (key, buf) => new Response(new Blob([await crypto.subtle.decrypt({ name: 'AES-GCM', iv: buf.slice(0, 12) }, key, buf.slice(12))]).stream().pipeThrough(new DecompressionStream('gzip')));
const state = async () => S || (S = await tx('readonly', s => s.get('s')) || null);
const list = async (k64, n) => {
  const key = await crypto.subtle.importKey('raw', Uint8Array.from(atob(k64), c => c.charCodeAt(0)), 'AES-GCM', false, ['decrypt']);
  const r = await fetch(ROOT + n, { cache: 'no-cache' }); if (!r.ok) throw new Error(n + ' ' + r.status);
  return { key, m: await (await open(key, await r.arrayBuffer())).json() };
};
/* 관리자는 관리자용 파일의 열쇠(akey)와 이름표(m/…)를, 사용자는 자기 기관 열쇠(okey)와 이름표(o/…)를 하나 더 받는다. 없거나 안 풀리면 그 자료만 안 열린다 */
const oid = async k => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(k)))].slice(0, 12).map(b => b.toString(16).padStart(2, '0')).join('');
async function start(k64, a64, o64) {
  const nm = async (d, k) => d + '/' + await oid(k) + '.bin'; let u; try { u = await list(k64, await nm('m', k64)); } catch (e) { u = await list(k64, 'm.bin').catch(() => { throw e; }); }
  const { key, m } = u, a = a64 || o64 ? await list(a64 || o64, await nm(a64 ? 'm' : 'o', a64 || o64)).catch(() => null) : null; S = { key, m, a }; await tx('readwrite', s => { s.put(S, 's'); });
  /* 지금 이름표에 없는 옛 파일은 보관함에서 뺀다 */
  const on = new Set(Object.values(m.f).concat(a ? Object.values(a.m.f) : []).map(n => ROOT + 'a/' + n)), c = await caches.open(BOX); for (const q of await c.keys()) if (!on.has(q.url)) await c.delete(q);
  return m.v;
}
async function stop() { S = null; await tx('readwrite', s => { s.clear(); }); await caches.delete(BOX); }
async function get(path) {
  const s = await state(), my = s && s.a && s.a.m.t && s.a.m.t[path]; if (my) return new Response(my, { headers: { 'content-type': T.js + '; charset=utf-8', 'cache-control': 'no-store' } });
  const g = s && [s, s.a].find(x => x && x.m.f[path]), n = g && g.m.f[path]; if (!n) return null;
  const u = ROOT + 'a/' + n, c = await caches.open(BOX); let r = await c.match(u), old = !!r;
  if (!r) { r = await fetch(u); if (!r.ok) return new Response('', { status: r.status }); }
  const buf = await r.arrayBuffer(); let o; try { o = await open(g.key, buf); const b = await o.arrayBuffer(); if (!old) c.put(u, new Response(buf)).catch(() => { }); return new Response(b, { headers: { 'content-type': (T[path.split('.').pop()] || 'application/octet-stream') + '; charset=utf-8', 'cache-control': 'no-store' } }); } catch (e) { if (old) { await c.delete(u); return get(path); } return new Response('', { status: 500 }); }
}
addEventListener('install', () => skipWaiting());
addEventListener('activate', e => e.waitUntil(clients.claim()));
addEventListener('message', e => { const p = e.ports[0], d = e.data || {}; e.waitUntil((d.t === 'start' ? start(d.key, d.akey, d.okey) : d.t === 'stop' ? stop() : Promise.reject(new Error('?'))).then(v => p.postMessage({ ok: 1, v }), x => p.postMessage({ err: String(x && x.message || x) }))); });
addEventListener('fetch', e => {
  const u = e.request.url.split(/[?#]/)[0]; if (e.request.method !== 'GET' || !u.startsWith(ROOT)) return; const p = decodeURI(u.slice(ROOT.length));
  if (!p || /^(index\.html|sw\.js|boot\.js|m\.bin|[amog]\/|edit\/|favicon)/.test(p)) return;
  e.respondWith(get(p).then(r => r || new Response('', { status: 404 })));
});
