/* 법령정보와 도움말이 함께 쓰는 틀: 왼쪽 차례, 찾기 칸, 도움말 화면. REFS.open('law'|'help', 열 곳)으로 연다. 자료는 help.js, topics.js, laws.js, text/ */
(function () {
'use strict';
const $ = s => document.querySelector(s), E = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const P = { back: 'M19 12H5M11 6l-6 6 6 6', find: 'M10.5 4a6.5 6.5 0 100 13 6.5 6.5 0 000-13zM15.5 15.5L21 21', next: 'M5 12h14M13 6l6 6-6 6' };
const ic = k => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[k]}"/></svg>`;
const toast = t => window.REFS.toast(t);
const copy = async (t, w = '조문을') => { try { await navigator.clipboard.writeText(t); toast(w + ' 복사했습니다.'); } catch (e) { const a = document.createElement('textarea'); a.value = t; document.body.appendChild(a); a.select(); const ok = document.execCommand('copy'); a.remove(); toast(ok ? w + ' 복사했습니다.' : '복사하지 못했습니다. 글을 끌어서 복사하세요.'); } };
const U = window.UI = { E, ic, on: '', toast, copy,
  find: (ph, q) => `<div class="fs"><div class="bx">${ic('find')}<input id="fq" type="search" aria-label="찾기" placeholder="${E(ph)}" value="${E(q)}" autocomplete="off"><button type="button" class="x" data-x aria-label="지우기"${q ? '' : ' hidden'}>×</button></div></div>` };

/* 도움말 */
const ORD = ['start', 'tour', 'tut', 'qg', 'gj', 'ai', 'home', 'in', 'doc', 'chk', 'sav', 'bat', 'post', 'tpl', 'rule', 'law', 'stat', 'org', 'bbs', 'faq', 'care', 'pdf'], H = HELP.flatMap(([g, l]) => l).sort((a, b) => ORD.indexOf(a.id) - ORD.indexOf(b.id)), hs = { v: 'tour', q: '', o: -1, hist: [] }, fl = t => String(t).replace(/[\s“”"'·,.]/g, '').toLowerCase();
const all = x => [x.n, x.a, x.s, ...(x.m || []).flat(), ...(x.p || []), x.w || '', ...(x.st || []).flatMap(y => y.slice(0, 2)), ...(x.q || []).flatMap(y => y.slice(0, 2)), ...(x.ex || []).flat()];
const mk = (t, q) => { const w = q.trim().split(/\s+/).filter(Boolean); if (!w.length) return E(t); return String(t).split(new RegExp('(' + w.map(x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')', 'gi')).map((p, i) => i % 2 ? `<mark>${E(p)}</mark>` : E(p)).join(''); };
const W4 = ['in', 'doc', 'chk', 'sav', 'bat'], NAV = [['home', '공고 목록'], ['in', '공고문 작성'], ['post', '공고문 게시'], ['tpl', '틀 만들기'], ['rule', '작성규칙'], ['law', '법령정보'], ['stat', '공고 통계'], ['org', '설정'], ['bbs', '게시판']];
const hnav = () => MENU.render({ id: 'help', t: '도움말', lb: '찾은 결과', cur: hs.q ? '' : hs.v, k: [['tour', 'play', '화면과 음성으로 소개'], ['qg', 'way', '공고문을 쓰는 차례'], ['faq', 'ask', '누르면 답이 나옴'], ['pdf', 'doc', '인쇄해서 보는 사용법']].map(([k, ic, d]) => ({ id: k, n: H.find(x => x.id === k).n, ic, d, at: `data-h="${k}"` })) });
function page() {
  const i = H.findIndex(x => x.id === hs.v), x = H[i], M = (window.MARKS || {})[x.pic] || [], b = H[i - 1], n = H[i + 1];
  return `${hs.hist.length ? `<button type="button" class="bkl" data-hb>${ic('back')}보던 내용으로</button>` : ''}${W4.includes(x.id) ? `<div class="stp2">${W4.map(k => `<button type="button" data-h="${k}"${k === x.id ? ' aria-current="step"' : ''}>${H.find(y => y.id === k).n}</button>`).join('')}</div>` : ''}<h1 class="ph">${x.n}</h1><p class="pl">${x.a}</p>${x.lk ? `<div class="lks">${x.lk.map(k => `<button type="button" data-h="${k[0]}">${MENU.ic(k[3])}<span><b>${k[1]}</b><small>${k[2]}</small></span></button>`).join('')}</div>` : ''}${x.c ? `<div id="hc" data-c="${x.c}"><p class="md" role="status">불러오는 중입니다.</p></div>` : ''}${x.ad ? `<div class="aiu"><span>연결 주소</span><b>${x.ad}</b><button type="button" class="btn p" data-aic="u">주소 복사</button></div>` : ''}${x.st ? `<ol class="hl2">${x.st.map(s => `<li><b>${s[0]}</b><br>${s[1]} <button type="button" class="ln" data-h="${s[2]}">자세히 보기</button></li>`).join('')}</ol>` : ''}${x.tr ? `<div class="trb"><p><b>${x.tr[0]}</b><br>${x.tr[1]}</p><button type="button" class="btn" data-act="${x.tr[2]}">${x.tr[3]}</button></div>` : ''}${x.q ? x.q.map((q, k) => `<details class="ar"${hs.o === k || x.ad && hs.o < 0 && !k ? ' open' : ''}><summary><span><b>${q[0]}</b></span></summary><div class="tx">${x.ad ? q[1] : `<p>${q[1]}</p>`}${q[2] ? `<p><button type="button" class="ln" data-lk="${q[2]}">${q[3]}</button></p>` : ''}</div></details>`).join('') : ''}${x.ex ? `<h2 class="aih">이렇게 말하세요</h2><div class="aix">${x.ex.map((q, k) => `<div><b>${q[0]}</b><p>${q[1]}<small>${q[2]}</small></p><button type="button" class="ln" data-aic="${k}" aria-label="${q[0]} 글 복사">복사</button></div>`).join('')}</div><h2 class="aih">알아 둘 점</h2>` : ''}${x.pic ? `<div class="pic"><img src="shots/${x.pic}.jpg" width="1440" height="810" alt="${x.n} 화면">${M.map((p, k) => p ? `<span style="left:${p[0]}%;top:${p[1]}%" aria-hidden="true">${k + 1}</span>` : '').join('')}</div>` : ''}${x.m ? `<ol class="hl2">${x.m.map(m => `<li><b>${m[0]}</b><br>${m[1]}</li>`).join('')}</ol>` : ''}${x.p ? `<ul class="pt">${x.p.map(p => `<li>${p}</li>`).join('')}</ul>` : ''}${x.w ? `<p class="ww">${x.w}</p>` : ''}${x.ad ? '<a class="btn" href="https://bid-pq.github.io/notice/g/ai.pdf" target="_blank" rel="noopener">AI 연결 설명서 보기(PDF)</a>' : ''}${x.go ? `<button type="button" class="btn p" data-m="${x.go[0]}">${x.go[1]}</button>` : ''}<div class="pn">${b ? `<button type="button" class="btn" data-h="${b.id}">${ic('back')}${b.n}</button>` : '<span></span>'}${n ? `<button type="button" class="btn" data-h="${n.id}">${n.n}${ic('next')}</button>` : ''}</div>`;
}
function found() {
  const w = hs.q.trim().split(/\s+/).map(fl).filter(Boolean), has = t => w.every(y => fl(t).includes(y)), nt = t => String(t).replace(/<[^>]*>/g, ' ').replace(/ +/g, ' ').trim(), o = [];
  H.forEach(x => { (x.q || []).forEach((q, k) => { if (has(q[0] + nt(q[1]))) o.push([x.id, k, q[0], nt(q[1]), 3]); }); (x.ex || []).forEach(q => { if (has(q[0] + q[1] + q[2])) o.push([x.id, -1, x.n + ': ' + q[0], q[1], 4]); }); (x.m || []).forEach(m => { if (has(x.n + m[0] + m[1]) && !w.every(y => fl(x.n).includes(y))) o.push([x.id, -1, x.n + ': ' + m[0], m[1], has(m[0]) ? 4 : 1]); }); if (has(x.n + x.a + x.s) || (x.p || []).concat(x.w || []).some(has)) o.push([x.id, -1, x.n, nt((x.p || []).concat(x.w || []).find(has) || x.a), has(x.n) ? 5 : 2]); });
  o.sort((a, b) => b[4] - a[4]);
  return o.length ? `<h2 class="sh">찾은 결과 <small>${o.length}개</small></h2>${o.map(r => `<button type="button" class="tr" data-h="${r[0]}" data-o="${r[1]}"><b>${mk(r[2], hs.q)}</b><span>${mk(r[3], hs.q)}</span></button>`).join('')}<p class="sm" style="margin-top:20px">법령과 기준은 <button type="button" class="ln" data-lq>법령정보에서 “${E(hs.q)}” 찾기</button>를 누르세요.</p>` : `<p class="md">“${E(hs.q)}”에 맞는 설명이 없습니다. <button type="button" class="ln" data-lq>법령정보에서 찾아보기</button></p>`;
}
/* c가 있는 항목(퀵 가이드, 길잡이, 따라 하기, 둘러보기, PDF)은 글 자리에 REFS.part(app.js)가 그 화면을 그린다 */
const hpart = () => { hnav(); $('#ct').innerHTML = hs.q ? found() : page(); const c = $('#hc'); REFS.part(c ? c.dataset.c : '', c); };
const hdraw = () => { hnav(); $('#main').innerHTML = U.find('무엇이 궁금하세요? 예: 계정, 한글 파일, 공고번호', hs.q) + '<div id="ct" aria-live="polite"></div>'; hpart(); };
const hgo = (v, o = -1) => { if (hs.v !== v || hs.q) hs.hist.push([hs.v, hs.q, hs.o, scrollY]); hs.v = v; hs.q = ''; hs.o = +o; hdraw(); scrollTo(0, 0); };

/* 다른 화면으로 갔다 오면 보던 곳을 그대로 보여 주고, 열 곳을 받으면 그리로 간다 */
const open = (v, to) => { U.on = v; if (v === 'law') { if (to) LAW2.start(to); else LAW2.draw(); } else { if (to) Object.assign(hs, { v: to, q: '', o: -1, hist: [] }); hdraw(); } };
const off = () => { U.on = ''; REFS.part(''); };
window.REFS = { open, off, toast: () => {}, mode: () => {}, org: () => '', part: () => {} };
document.addEventListener('click', e => {
  if (!U.on) return; const b = e.target.closest('#toc button,#main button'); if (!b || b.dataset.act || b.closest('#hc')) return; const d = b.dataset;
  if ('x' in d) { $('#fq').value = ''; b.hidden = true; $('#fq').focus(); return U.on === 'law' ? LAW2.input('') : (hs.q = '', hpart()); }
  if (U.on === 'law') { LAW2.click(e); const x = $('.fs .x'); if (x) x.hidden = !$('#fq').value; return; }
  if (d.h) return hgo(d.h, d.o ?? -1);
  if (d.aic) { const x = H.find(y => y.id === hs.v); return d.aic === 'u' ? copy(x.ad, '연결 주소를') : copy(x.ex[d.aic][1], '글을'); }
  if (d.m) return REFS.mode(d.m);
  if ('hb' in d) { const h = hs.hist.pop(); [hs.v, hs.q, hs.o] = h; hdraw(); return scrollTo(0, h[3]); }
  if (d.lk) { if (d.lk[0] === 'h') return hgo(d.lk.slice(2)); return REFS.mode('law', d.lk); }
  if ('gq' in d) { const q = hs.q; hgo('gj'); return REFS.part('gj', $('#hc'), q); }
  if ('lq' in d) { const q = hs.q; REFS.mode('law'); $('#fq').value = q; $('.fs .x').hidden = false; LAW2.input(q); }
});
let kt; document.addEventListener('input', e => { if (!U.on || e.target.id !== 'fq') return; const v = e.target.value; $('.fs .x').hidden = !v; clearTimeout(kt); kt = setTimeout(() => { if (U.on === 'law') LAW2.input(v.trim()); else { hs.q = v.trim(); hpart(); } }, 120); });
document.addEventListener('change', e => U.on === 'law' && LAW2.change(e));
document.addEventListener('toggle', e => U.on === 'law' && LAW2.toggle(e), true);
document.addEventListener('keydown', e => { if (!U.on) return; if (e.key === '/' && !document.querySelector('dialog[open]') && !/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); $('#fq').focus(); } if (e.key === 'Escape' && e.target.id === 'fq' && e.target.value) { e.preventDefault(); $('[data-x]').click(); } });
})();
