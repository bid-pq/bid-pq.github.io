/* 옛 한글 파일(.hwp)을 hwpx로 바꿈. 공개 편집기 rhwp(MIT)의 변환 부분만 씀 */
import init, { HwpDocument } from './rhwp.js';
const at = new URL('./rhwp.txt', import.meta.url), SIZE = 15315152; let on = null;
async function wasm(say) {
  const r = await fetch(at); if (!r.ok) throw new Error('rhwp.txt ' + r.status); const rd = r.body.getReader(), td = new TextDecoder(), gz = new DecompressionStream('gzip'), w = gz.writable.getWriter(), out = new Response(gz.readable).arrayBuffer(); let rest = '', got = 0;
  for (;;) { const { done, value } = await rd.read(); if (done) break; got += value.length; say(Math.min(1, got / SIZE)); rest += td.decode(value, { stream: true }); const k = rest.length - rest.length % 4, s = atob(rest.slice(0, k)); rest = rest.slice(k); const u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); await w.write(u); }
  await w.close(); return out;
}
export async function toHwpx(bytes, say) {
  if (!globalThis.measureTextWidth) globalThis.measureTextWidth = (f, t) => [...t].length * 8;
  if (!on) on = wasm(say).then(b => init({ module_or_path: b })).catch(e => { on = null; throw e; }); await on; const d = new HwpDocument(bytes); try { return d.exportHwpx(); } finally { d.free(); }
}
