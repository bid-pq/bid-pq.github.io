/* 공고문 생성기와 편집기를 잇는 부분. 편집기는 rhwp-studio 0.9.3(MIT, rhwp-LICENSE.txt). */
{
  const H = parent !== window && (window.frameElement && window.frameElement.BH || parent.BIDALL_HOST), $ = i => document.getElementById(i); let tm;
  const toast = t => { const e = $('bdt'); e.textContent = t; e.hidden = false; clearTimeout(tm); tm = setTimeout(() => { e.hidden = true; }, 5000); };
  const fail = t => { $('bdw').hidden = false; $('bdw').innerHTML = `${t}<small>공고문으로 돌아가 한글 파일 저장을 쓰면 지금 공고문을 받을 수 있습니다.</small>`; };
  window.BIDALL_DOC = { url: '', name: H ? H.file : '공고문.hwpx', load: async () => { if (!H) throw new Error('공고문 작성 프로그램에서 열어야 합니다.'); return H.bytes; } };
  try { localStorage.setItem('rhwp-locale', 'ko'); } catch (e) { }
  /* 편집기 본체는 압축해 글자로 담아 두었다(rhwp.txt). 받는 양이 30MB에서 절반으로 준다 */
  const of = window.fetch.bind(window), Z = window.BIDALL_SIZE;
  const wasm = async () => {
    const r = await of('rhwp.txt'); if (!r.ok) throw new Error('rhwp.txt ' + r.status); const rd = r.body.getReader(), td = new TextDecoder(), gz = new DecompressionStream('gzip'), w = gz.writable.getWriter(), out = new Response(gz.readable).arrayBuffer(); let rest = '', got = 0;
    for (;;) { const { done, value } = await rd.read(); if (done) break; got += value.length; const p = $('bdp'); if (p) p.style.width = Math.min(100, got / Z * 100) + '%'; const n = $('bdn'); if (n) n.textContent = `${Math.min(Z, got) / 1e6 | 0}MB / ${Math.round(Z / 1e6)}MB`; rest += td.decode(value, { stream: true }); const k = rest.length - rest.length % 4, s = atob(rest.slice(0, k)); rest = rest.slice(k); const u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); await w.write(u); }
    await w.close(); return new Response(await out, { headers: { 'content-type': 'application/wasm' } });
  };
  window.fetch = (u, o) => /rhwp_bg[^/]*\.wasm/.test(String(u && u.url || u)) ? wasm().catch(e => { fail('편집기를 받지 못했습니다.'); throw e; }) : of(u, o);
  window.BIDALL_SAVE = async (blob, name) => {
    const r = H ? await H.save(new Uint8Array(await blob.arrayBuffer()), name) : 'none';
    window.BIDALL_BAD = r !== 'ok'; if (r === 'ok') toast('한글 파일을 받았습니다.'); else if (r === 'none') toast('이 화면에서는 파일을 내려받을 수 없습니다.'); else if (r === 'fail') toast('저장하지 못했습니다. 잠시 뒤 다시 해 보세요.');
  };
  addEventListener('keydown', e => { if (e.key !== 'Escape' || e.isComposing) return; const o = [...document.querySelectorAll('.modal-overlay')].pop(); if (o) setTimeout(() => { if (o.isConnected) [...o.querySelectorAll('button')].find(b => /^(취소|×|닫기)$/.test(b.textContent.trim()))?.click(); }, 60); }, true);
  addEventListener('DOMContentLoaded', () => {
    if (H) $('bdT').textContent = H.name; if (H && H.tpl) document.documentElement.classList.add('tpl');
    $('bdBack').onclick = () => H && H.back(); $('bdSave').onclick = () => window.BIDALL_CMD && window.BIDALL_CMD('file:save-as-hwpx');
    const t0 = Date.now(), w = setInterval(() => { if (window.BIDALL_READY) { clearInterval(w); if (window.BIDALL_PAGES && !window.BIDALL_PAGES()) fail('공고문을 열지 못했습니다.'); else $('bdw').hidden = true; } else if (Date.now() - t0 > 240000) { fail('편집기를 여는 데 너무 오래 걸립니다.'); clearInterval(w); } }, 150);
  });
}
