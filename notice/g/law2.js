/* 법령정보 새 화면. 왼쪽은 주제·법령, 오른쪽은 답과 조문 원문. 자료: topics.js(주제별 답), text/*.js(조문 원문), laws.js(소개와 주요 사항), laws-local.js(조례·규칙) */
(function () {
'use strict';
const U = window.UI, E = U.E, L = LAWS, DOC = { jl: ['지방계약법', '지방계약법 법률'], jy: ['지방계약법 시행령', '지방계약법 시행령'], jr: ['지방계약법 시행규칙', '지방계약법 시행규칙'], jp: ['계약집행기준', '지방자치단체 입찰 및 계약집행기준 예규'], nk: ['낙찰자 결정기준', '지방자치단체 입찰시 낙찰자 결정기준 적격심사 예규'], gl: ['건설산업기본법', '건산법 법률'], gy: ['건설산업기본법 시행령', '건산법 시행령'], gr: ['건설산업기본법 시행규칙', '건산법 시행규칙'] };
const IDS = Object.keys(DOC), ITEM = { jl: ['jibang', 0], jy: ['jibang', 1], jr: ['jibang', 2], jp: ['jip', 0], nk: ['nak', 0], gl: ['geonsan', 0], gy: ['geonsan', 1], gr: ['geonsan', 2] };
const T = TOPICS.flatMap(([g, l]) => l.map(t => Object.assign(t, { g }))), it = id => L.items.find(x => x.id === id);
const D = d => d.split('-').map(Number).join('. ') + '.', flat = t => String(t).replace(/[\s「」『』·ㆍ‧・,()“”"]/g, '').toLowerCase();
const today = new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Seoul' }), gap = d => Math.round((Date.parse(d) - Date.parse(today)) / 864e5);
/* 같은 뜻으로 쓰는 말 */
const SYN = [['선금', '선급금'], ['동가', '동일가격', '같은가격'], ['a값', '보험료사후정산'], ['현설', '현장설명'], ['산안비', '산업안전보건관리비'], ['직불', '직접지급'], ['이의제기', '이의신청'], ['시평액', '시공능력평가액', '시공능력'], ['상호진출', '상호시장'], ['중처법', '중대재해'], ['공동도급', '공동계약'], ['긴급입찰', '긴급공고', '긴급'], ['체불', '미지급'], ['하청', '하도급'], ['착오', '정정공고'], ['변경공고', '정정공고']];
const st = { v: 'home', q: '', open: '', hist: [], all: {}, a: '', b: '' };
let ready = 0, wait = [], started = 0, book = null;
const load = (src, ok) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => { ready = -1; draw(); }; document.head.appendChild(s); };
const fetchText = () => { if (started) return; started = 1; IDS.forEach(i => load(`text/${i}.js`, () => { LT[i].a.forEach(r => { r[4] = flat(r[0] + r[1]); r[5] = flat(DOC[i].join('') + r[0] + r[1] + r[3]); }); if (++ready === IDS.length) { wait.forEach(f => f()); wait = []; } })); setTimeout(() => window.LAWS_LOCAL || load('laws-local.js', () => { if (U.on !== 'law') return; nav(); if (st.q) part(); }), 300); };
const whenText = f => ready === IDS.length ? f() : wait.push(f);

const out = (u, t, c) => `<a href="${E(encodeURI(decodeURI(u)))}" target="_blank" rel="noopener noreferrer"${c ? ` class="${c}"` : ''}>${t}</a>`;
const url = (i, no) => { const d = it(ITEM[i][0]).docs[ITEM[i][1]]; return /^[jg][lyr]$/.test(i) ? `https://www.law.go.kr/법령/${LT[i].n.replace(/\s/g, '')}/${no}` : d.u; };
const words = q => q.trim().split(/\s+/).filter(Boolean).map(w => /^\d+조(의\d+)?$/.test(w) ? '제' + w : w);
const alts = w => { const f = flat(w), g = SYN.filter(s => s.some(x => x === f)); return [...new Set([f, ...g.flat()])]; };
const mk = (t, q) => { const w = q ? words(q).flatMap(alts).filter(x => x.length > 1 || /\d/.test(x)) : []; if (!w.length) return E(t); const re = new RegExp('(' + w.map(x => [...x].map(c => c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('[\\s·]?')).join('|') + ')', 'gi'); return String(t).split(re).map((p, i) => i % 2 ? `<mark>${E(p)}</mark>` : E(p)).join(''); };

/* 조문 한 개. 펼치면 원문이 나온다 */
const LV = [/^[①-⑳㉑-㉟]/, /^\d+(의\d+)?\.(?!\d)/, /^[가-하]\.\s?/, /^\d+\)/, /^[가-하]\)/, /^\(\d+\)/, /^\([가-하]\)/];
const lines = (b, hl, q) => {
  const ls = b.split('\n'), sh = ls.filter(x => x.trim().length < 9).length, seen = []; let n = 0;
  return (sh > 8 ? '<p class="bk2">표가 있는 부분은 줄이 흐트러져 보일 수 있습니다. 표는 원문에서 확인하세요.</p>' : '') + ls.map((x, i) => {
    const k = LV.findIndex(r => r.test(x.trim())); if (k >= 0) { if (!seen.includes(k)) seen.push(k); n = seen.indexOf(k); } else if (!i) seen.push(-1);
    return `<p class="${n ? 'd' + Math.min(3, n) : ''}${hl.some(h => ('  ' + x).includes(h)) ? ' hl' : ''}">${mk(x.trim(), q)}</p>`;
  }).join('');
};
const snip = (r, q) => { const w = words(q).flatMap(alts); const l = r[3].split('\n').find(x => w.some(y => flat(x).includes(y))) || r[3].split('\n')[0]; const t = l.trim(), f = w.map(y => t.indexOf(y)).filter(p => p >= 0)[0] || 0, s = Math.max(0, f - 40); return (s ? '…' : '') + t.slice(s, s + 130) + (t.length > s + 130 ? '…' : ''); };
const art = (i, r, o = {}) => `<details class="ar" data-i="${i}" data-n="${LT[i].a.indexOf(r)}" data-h="${E(JSON.stringify(o.hl || []))}"${o.open ? ' open' : ''}><summary><span><b>${o.nm === false ? '' : E(DOC[i][0]) + ' '}${mk(r[0].replace(/\.$/, ''), o.q)}</b><em>${mk(r[1], o.q)}</em>${o.q ? `<p>${mk(snip(r, o.q), o.q)}</p>` : ''}</span></summary>${o.open ? body(i, r, o.hl || [], o.q) : ''}</details>`;
const body = (i, r, hl, q) => `<div class="tx">${r[2] ? `<p class="bk2">${E(r[2])}</p>` : ''}${lines(r[3], hl, q)}<div class="ac"><button type="button" class="btn" data-copy="${i}|${LT[i].a.indexOf(r)}">조문 복사</button>${out(url(i, r[0]), /^[jg][lyr]$/.test(i) ? '국가법령정보센터에서 이 조문 열기' : '국가법령정보센터에서 원문 열기', 'btn')}</div></div>`;
/* 원문을 넣지 않은 법령은 요약과 링크 */
const sumr = (id, k, q) => { const x = it(id), d = docOf(x, k[0]); return `<div class="lk2"><span><b>${mk(x.al[0] && x.n.length > 16 ? x.al[0] : x.n, q)}</b><br><small>${mk(k[0], q)}</small></span><span>${mk(k[1], q)}<br><small>${artLink(d, k[0])} · <button type="button" data-v="i:${id}">법령 소개 보기</button></small></span></div>`; };
const docOf = (x, n) => { const f = /^영 /.test(n) ? '시행령' : /^규칙 /.test(n) ? '시행규칙' : '법률'; return x.docs.find(d => d.k === f) || x.docs[0]; };
const artLink = (d, n) => { const m = /제\d+조(의\d+)?/.exec(n); return m && /^(법률|시행령|시행규칙)$/.test(d.k) && /^(법|영|규칙) /.test(n) ? out(`https://www.law.go.kr/법령/${full(d).replace(/\s/g, '')}/${m[0]}`, `${m[0]} 원문 열기`) : out(d.u, '원문 열기'); };
const full = d => d.n;

const where = () => { const [k, id] = st.v.split(':'); return st.q ? '' : k === 't' || k === 'home' ? 't' : k === 'next' ? 'next>next:' + pNo(id) : k === 'i' ? (Object.keys(ITEM).some(i => ITEM[i][0] === id) ? 'etc' : 'oth') : k === 'd' ? 'd:' + id : st.v; };
/* 법령 원문의 묶음 [이름표, 이름, [원문, 묶음 안에서 부르는 이름]] */
const LG = [['jb', '지방계약법', [['jl', '법률'], ['jy', '시행령'], ['jr', '시행규칙']]], ['yg', '행정안전부 예규', [['jp', '계약집행기준'], ['nk', '낙찰자 결정기준']]], ['gs', '건설산업기본법', [['gl', '법률'], ['gy', '시행령'], ['gr', '시행규칙']]]];
/* 곧 바뀌는 기준을 남은 때로 나눔 [이름, 그 안의 것]. 앞 기간에 든 것은 다음 기간에 다시 넣지 않고, 한 달은 달력의 같은 날까지로 센다 */
const day = n => new Date(Date.parse(today) + n * 864e5).toISOString().slice(0, 10), mon = m => { const [y, mo, d] = today.split('-').map(Number); return new Date(Date.UTC(y, mo - 1 + m, Math.min(d, new Date(Date.UTC(y, mo + m, 0)).getUTCDate()))).toISOString().slice(0, 10); };
const PD = (() => { const f = (a, b) => L.next.filter(n => n.d > a && n.d <= b), old = f('', day(-1)); return [['1주 이내', f(day(-1), day(7))], ['1개월 이내', f(day(7), mon(1))], ['3개월 이내', f(mon(1), mon(3))], ['그 이후', f(mon(3), '9999')]].concat(old.length ? [['이미 바뀐 것', old]] : []); })();
/* 고르지 않았으면 내용이 있는 가장 가까운 기간 */
const pNo = id => id ? +id : Math.max(0, PD.findIndex(p => p[1].length)), soon = PD.slice(0, 3).find(p => p[1].length);
/* 메뉴 이름 아래 설명 글은 누르기 전에 무엇이 들어 있는지 알게 적는다. 조례·규칙 건수는 목록(laws-local.js)을 읽은 뒤에 나온다 */
const locD = () => { const m = mine(), l = m && m[3] && XL().a[m[0]][m[1]]; return l ? `${m[3]} ${l.length}건` : '지자체별 목록'; };
const nav = () => {
  const w = where(), v = (id, k, n, o) => Object.assign({ id, n, at: `data-v="${k}"` }, o);
  MENU.render({ id: 'law', t: '법령정보', lb: '찾은 결과', cur: !w ? '' : w === 'oth' ? 'etc>oth' : w[0] === 'd' ? `etc>${LG.find(g => g[2].some(x => 'd:' + x[0] === w))[0]}>${w}` : w, k: [
    v('t', 'home', '주제별 답', { ic: 'chat', d: '공고기간, 지역제한 등', r: `<i class="n">${T.length}</i>` }),
    v('etc', 'etc', '법령 원문', { ic: 'book', d: '법률, 시행령, 예규', k: LG.map(([g, n, a]) => v('etc>' + g, 'd:' + a[0][0], n, { b: 1, r: `<i class="n">${a.length}</i>`, k: a.map(x => v(`etc>${g}>d:${x[0]}`, 'd:' + x[0], x[1], { s: 1, fn: DOC[x[0]][0] })) })).concat(v('etc>oth', 'oth', '그 밖의 법령·고시', { b: 1 })) }), v('local', 'local', '조례·규칙', { ic: 'town', d: locD() }), v('next', 'next', '곧 바뀌는 기준', { ic: 'cal', d: soon ? `${soon[0]} ${soon[1].length}건` : '3개월 이내 없음', k: PD.map((p, i) => v('next>next:' + i, 'next:' + i, p[0], { r: `<i class="n">${p[1].length}</i>` })) })] });
};
const row = (t, q) => `<button type="button" class="tr" data-v="t:${t.id}"><b>${mk(t.n, q)}</b><span>${mk(t.a, q)}</span></button>`;
const NW = matchMedia('(max-width:900px)'), two = () => !NW.matches;
const pair = id => `<div class="t2"><div><div class="lp">${TOPICS.map(([g, l]) => `<section><h2>${E(g)}<i>${l.length}</i></h2>${l.map(t => `<button type="button" data-v="t:${t.id}"${t.id === id ? ' aria-current="true"' : ''}>${E(t.n)}</button>`).join('')}</section>`).join('')}</div><p class="sm">${D(L.info.base)} 기준입니다. 답은 법령과 예규를 바탕으로 프로그램에서 풀어 쓴 것이니 중요한 판단은 조문 원문으로 확인하세요.</p></div>${id ? `<div class="rp">${V.one(id)}</div>` : ''}</div>`;
const V = {
  /* 넓은 화면은 주제 목록과 답을 나란히, 좁은 화면은 목록에서 누르면 답만 */
  home() { return pair(two() ? T[0].id : ''); },
  t(id) { return two() ? pair(id) : V.one(id); },
  one(id) {
    const t = T.find(x => x.id === id), rel = T.filter(x => x.g === t.g && x !== t), bk = t.b.map(b => (book = book || GEN.book()).add.find(r => r.k === 'r' + b));
    return `<h1 class="ph">${E(t.n)}</h1><p class="an">${E(t.a)}</p>${t.r ? `<table class="tb2"><thead><tr>${t.h.map(x => `<th>${E(x)}</th>`).join('')}</tr></thead><tbody>${t.r.map(r => `<tr>${r.map((c, i) => i ? `<td>${E(c)}</td>` : `<th scope="row">${E(c)}</th>`).join('')}</tr>`).join('')}</tbody></table>` : ''}${t.p ? `<ul class="pt">${t.p.map(x => `<li>${E(x)}</li>`).join('')}</ul>` : ''}${t.w ? `<p class="ww">${E(t.w)}</p>` : ''}
<h2 class="sh">근거 조문 ${t.f.some(f => f[2] && f[2].length) ? '<small>노란 바탕이 답이 나온 부분입니다</small>' : ''}</h2><div id="rf"></div>${bk.length ? `<h2 class="sh">공고문에는 이렇게 들어갑니다</h2>${bk.map(r => `<div class="lk2"><span><b>${E(r.nm)}</b><br><small>${E(r.on)}</small></span><span>${r.ts.map(([k, x]) => `${k ? `<small>${k}</small><br>` : ''}${E(x).replace(/\n/g, '<br>').replace(/\[([^\[\]]{1,24})\]/g, '<u class="tk">$1</u>')}`).join('<br>')}</span></div>`).join('')}` : ''}${two() ? '' : `<h2 class="sh">같은 묶음의 다른 주제</h2>${rel.map(x => row(x)).join('')}`}`;
  },
  d(i) { const x = it(ITEM[i][0]), d = x.docs[ITEM[i][1]]; return `<h1 class="ph">${E(i === 'jl' ? '지방계약법' : DOC[i][0])}</h1><p class="pl">${E(d.no)}, ${D(d.d)} 시행. ${i === 'nk' ? '시설공사 적격심사 부분만 넣었습니다. ' : ''}${out(d.u, '국가법령정보센터에서 전체 원문 열기')}</p><div id="dl"></div>`; },
  i(id) {
    const x = it(id), own = IDS.filter(i => ITEM[i][0] === id), c = L.next.filter(n => n.id === id);
    return `<h1 class="ph">${E(x.n)}</h1><p class="pl">${E(x.s)}</p>${x.w ? `<p class="ww">${E(x.w)}</p>` : ''}${own.length ? `<p class="go2">${own.map(i => `<button type="button" class="btn" data-v="d:${i}">${E(DOC[i][0])} 조문 보기</button>`).join(' ')}</p>` : ''}<h2 class="sh">주요 사항</h2>${x.k.map(k => `<div class="lk2"><b>${E(k[0])}</b><span>${E(k[1])}<br><small>${artLink(docOf(x, k[0]), k[0])}</small></span></div>`).join('')}<h2 class="sh">원문</h2>${x.docs.map(d => `<div class="lk2"><span>${out(d.u, E(d.n))}</span><span>${E(d.no)}, ${D(d.d)} 시행</span></div>`).join('')}${c.length ? `<h2 class="sh">바뀔 내용</h2>${c.map(nx).join('')}` : ''}<h2 class="sh">공고문에서 쓰이는 곳</h2><p>${x.u.map(E).join(', ')}</p>`;
  },
  etc() { return `<h1 class="ph">법령 원문</h1><p class="pl">왼쪽에서도 바로 고를 수 있습니다.</p>${LG.map(g => `<section class="tgr"><h2>${E(g[1])}</h2>${g[2].map(([i]) => `<button type="button" class="tr" data-v="d:${i}"><b>${E(i === 'jl' ? '지방계약법' : DOC[i][0])}</b><span>${E(it(ITEM[i][0]).docs[ITEM[i][1]].no)}</span></button>`).join('')}</section>`).join('')}<section class="tgr"><h2>그 밖</h2><button type="button" class="tr" data-v="oth"><b>그 밖의 법령·고시</b><span>공고문과 관련된 법령, 예규, 고시 ${L.items.length}개</span></button></section>`; },
  oth() { return `<h1 class="ph">그 밖의 법령·고시</h1><p class="pl">이름을 누르면 주요 사항과 원문 링크가 나옵니다.</p>${L.cats.map(c => `<section class="tgr"><h2>${E(c[1])}</h2>${L.items.filter(x => x.c === c[0]).map(x => `<button type="button" class="tr" data-v="i:${x.id}"><b>${E(x.n)}</b><span>${E(x.s)}</span></button>`).join('')}</section>`).join('')}`; },
  next(id) {
    const [n, a] = PD[pNo(id)], ds = [...new Set(a.map(x => x.d))], left = d => { const g = gap(d); return g < 0 ? (a.some(x => x.d === d && x.k === 'e') ? '지났습니다' : '시행됐습니다') : g === 0 ? '오늘' : g <= 60 ? g + '일 남음' : Math.round(g / 30.4) + '개월쯤 남음'; };
    return `<h1 class="ph">곧 바뀌는 기준</h1><p class="pl">${D(L.info.base)}까지 확인한 개정과 종료 예정입니다. 앞 기간에 든 것은 다음 기간에 다시 넣지 않았습니다.</p><div class="nx"><h2>${n}<i>${a.length}</i></h2>${ds.map(d => `<div class="nd"><div><b>${D(d)}</b><small>${left(d)}</small></div><div>${a.filter(x => x.d === d).map(x => `<div class="ni"><b>${E(x.t)}</b><p>${E(x.x)}</p><small>${x.u ? out(x.u, '원문 열기') + ' · ' : ''}<button type="button" data-v="i:${x.id}">법령 소개 보기</button></small></div>`).join('')}</div></div>`).join('') || '<p class="no">이 기간에 바뀌는 기준은 없습니다.</p>'}</div>`;
  },
  local() { return `<h1 class="ph">조례·규칙</h1><p class="pl">계약과 관련된 조례·규칙의 이름과 시행일을 모은 목록입니다. 내용은 검토하지 않았고 빠진 것이 있을 수 있습니다.</p><div id="lc"></div>`; }
};
const nx = n => { const g = gap(n.d); return `<div class="lk2"><span><b>${D(n.d)}</b><br><small>${g < 0 ? (n.k === 'e' ? '끝났습니다' : '시행됐습니다') : g === 0 ? '오늘' : g <= 60 ? g + '일 남음' : ''}</small></span><span><b>${E(n.t)}</b><br>${E(n.x)}<br><small>${n.u ? out(n.u, '원문 열기') + ' · ' : ''}<button type="button" data-v="i:${n.id}">법령 소개 보기</button></small></span></div>`; };

/* 찾기: 바로 답, 조문 원문, 다른 법령, 조례·규칙 */
const score = (r, i, W) => { let s = { jl: 3, jy: 4, jr: 3, jp: 3, nk: 2 }[i] || 0; for (const a of W) { if (!a.some(x => r[5].includes(x))) return 0; if (/^제\d+조(의\d+)?$/.test(a[0])) { if (r[0] === a[0]) s += 200; continue; } if (a.some(x => flat(r[1]).includes(x))) s += 40; s += Math.min(6, Math.max(...a.map(x => r[5].split(x).length - 1))); } return s; };
const search = q => {
  const W = words(q).map(alts), all = t => W.every(a => a.some(x => t.includes(x))), ts = T.map(t => { const n = flat(t.n), f = flat([t.n, t.a, t.s, (t.r || []).flat().join(' '), (t.p || []).join(' '), t.w || '', t.f.map(x => (DOC[x[0]] ? DOC[x[0]].join('') : it(x[0].slice(1)).n) + x[1]).join(' ')].join(' ')), s = flat(t.s + t.a); return all(f) ? [W.reduce((k, a) => k + (a.some(x => n.includes(x)) ? 10 : a.some(x => s.includes(x)) ? 4 : 1), 0), t] : null; }).filter(Boolean).sort((a, b) => b[0] - a[0]);
  const ar = ready === IDS.length ? IDS.flatMap(i => LT[i].a.map(r => [score(r, i, W), i, r])).filter(x => x[0]).sort((a, b) => b[0] - a[0]) : null;
  const ks = L.items.filter(x => !Object.values(ITEM).some(y => y[0] === x.id)).flatMap(x => { const nm = flat(x.n + x.al.join('') + x.docs.map(d => d.n).join('')), hit = x.k.filter(k => W.every(a => a.some(y => (nm + flat(k.join(''))).includes(y)))); return hit.length ? (W.every(a => a.some(y => nm.includes(y))) ? hit.slice(0, 1) : hit).map(k => [x.id, k]) : all(nm + flat(x.s + x.u.join(''))) ? [[x.id, x.k[0]]] : []; });
  return { ts: ts.map(x => x[1]), ar, ks };
};
/* 조례·규칙 목록. 광주광역시와 전라남도 이름으로 남은 것은 통합특별시에 합쳐 보여 준다(r[6]은 종전 이름) */
const XL = () => {
  const X = window.LAWS_LOCAL, M = '전남광주통합특별시'; if (!X || X.ok) return X; X.ok = 1;
  for (const old of ['광주광역시', '전라남도']) { for (const b in X.a[old]) { const to = X.a[M][b] = X.a[M][b] || []; for (const y of X.a[old][b]) if (!to.some(z => z[0] === y[0])) { const c = y.slice(); c[6] = old; to.push(c); } } delete X.a[old]; }
  const n = b => b === '본청' ? '0' : b === '교육청' ? '1' : b; X.a[M] = Object.fromEntries(Object.entries(X.a[M]).sort((x, y) => n(x[0]) < n(y[0]) ? -1 : 1)); return X;
};
/* 우리 기관의 조례·규칙이 있는 자리 [시·도, 기관, 안내, 메뉴에 적을 이름]. 공사·공단은 이름으로 짐작해 세운 지방자치단체 것을 고른다 */
let on1 = false;
const mine = () => {
  const o = window.REFS.org(), X = XL(); if (!o || !X) return null;
  const a = GEN.sido(o), t = GEN.orgT(o) || {}, z = X.a[a]; if (!z) return null;
  const f = (TPL[o] || {}).full || o, has = l => l in z, nm = b => b === '본청' ? a : b;
  const no = l => [a, '', `${l}의 조례·규칙은 이 목록에 없어서 ${a} 전체를 보여 줍니다. ${out('https://www.law.go.kr/unSc.do?query=' + l, `국가법령정보센터에서 ${l} 찾기`)}`];
  if (t.k === 'edu') return [a, '교육청', `${a}교육청의 조례·규칙입니다.`, '교육청'];
  if (/묶음$|그 밖의|^산림조합/.test(o)) return [a, '', `${a} 안의 모든 기관입니다.`];
  if (t.k) {
    const c = /^제주/.test(a) || [a, '전라남도', '광주광역시'].some(x => f.startsWith(x)) ? '' : Object.keys(TPL).filter(x => !(GEN.orgT(x) || {}).k && GEN.sido(x) === a).map(x => x.split(' ').pop()).find(l => /[시군구]$/.test(l) && l.length > 2 && [o, f].some(x => x.startsWith(l.slice(0, -1)))), b = c || '본청';
    return has(b) ? [a, b, `우리 기관은 조례를 만들지 않아서, 세운 곳으로 보이는 ${nm(b)}의 조례·규칙을 골랐습니다. 다르면 바꾸세요.`, nm(b)] : no(b);
  }
  const l = o.split(' ').pop(); if (has(l)) return [a, l, `우리 기관(${l})의 조례·규칙입니다.`, '우리 기관'];
  return /[가-힣][시군구]$/.test(l) && !/^제주/.test(a) ? no(l) : [a, '본청', `${a}의 조례·규칙입니다.`, '우리 기관'];
};
const locals = q => { const X = XL(), w = words(q).map(flat), o = []; if (X) for (const a in X.a) if (!st.a || st.a === a) for (const b in X.a[a]) if (!st.b || st.b === b) for (const r of X.a[a][b]) if (w.every(x => flat(a + (r[6] || '') + b + r[0] + X.g[r[4]]).includes(x))) o.push([a, b, r]); return o; };
const locRow = ([a, b, r], q) => `<div class="lk2"><span>${E(a)} ${E(b)}</span><span>${out(r[5] || 'https://www.law.go.kr/자치법규/' + r[0].replace(/\s/g, ''), mk(r[0], q))}<br><small>${E(r[1])} 제${E(r[2])}호, ${D(r[3])} 시행</small></span></div>`;
const sec = (k, h, a, n, f) => a.length ? `<h2 class="sh">${h} <small>${a.length.toLocaleString()}개</small></h2>${a.slice(0, st.all[k] || n).map(f).join('')}${a.length > (st.all[k] || n) ? `<button type="button" class="btn mr1" data-all="${k}">더 보기 (${(a.length - (st.all[k] || n)).toLocaleString()}개 남음)</button>` : ''}` : '';
const results = () => {
  const q = st.q, r = search(q), sv = [st.a, st.b]; st.a = st.b = ''; const lo = locals(q); [st.a, st.b] = sv;
  const h = sec('t', '바로 답', r.ts, 5, t => row(t, q)) + (r.ar ? sec('a', '조문 원문', r.ar, 8, x => art(x[1], x[2], { q })) : `<p class="md">${ready < 0 ? '조문 원문을 불러오지 못했습니다. 화면을 새로 고쳐 보세요.' : '조문 원문을 불러오는 중입니다.'}</p>`) + sec('k', '다른 법령·고시', r.ks, 5, x => sumr(x[0], x[1], q)) + sec('l', '지방자치단체 조례·규칙', lo, 5, x => locRow(x, q));
  return h.includes('class="sh"') ? h + `<p class="sm" style="margin-top:28px">찾는 내용이 없으면 ${out('https://www.law.go.kr/unSc.do?query=' + q, `국가법령정보센터에서 “${E(q)}” 찾기`)}</p>` : h.includes('불러오는') ? h : `<p class="md">“${E(q)}”에 맞는 내용이 없습니다. 낱말을 줄이거나 ${out('https://www.law.go.kr/unSc.do?query=' + q, '국가법령정보센터에서 찾아보세요')}.</p>`;
};
const OFT = ['공고기간', '지역제한', '현장설명', '낙찰하한율', '공동계약', '선금', '시행령 제36조'];
function part() {
  if (st.q) { $('#ct').innerHTML = results(); if (ready !== IDS.length) whenText(() => st.q && U.on === 'law' && part()); return; }
  let [k, id, no, ho] = st.v.split(':');
  $('#ct').innerHTML = `${st.hist.length ? `<button type="button" class="bkl" data-back>${U.ic('back')}보던 내용으로</button>` : ''}${V[k](id)}`;
  if (k === 'home' && two()) { k = 't'; id = T[0].id; }
  if (k === 't') whenText(() => { const e = $('#rf'), t = T.find(x => x.id === id); if (e) e.innerHTML = t.f.map((f, n) => f[0][0] === '@' ? sumr(f[0].slice(1), it(f[0].slice(1)).k.find(y => y[0] === f[1])) : art(f[0], LT[f[0]].a.find(r => r[0] === f[1] && (!f[2].length || f[2].some(h => r[3].split('\n').some(l => ('  ' + l).includes(h))))) || LT[f[0]].a.find(r => r[0] === f[1]), { hl: f[2], open: !n })).join(''); });
  if (k === 'd') whenText(() => { const e = $('#dl'); if (!e) return; let c = ''; const hit = no && LT[id].a.find(r => r[0] === no || r[0].startsWith(no + ' ')); e.innerHTML = LT[id].a.map(r => { const h = r[2] !== c && r[2] ? `<h3 class="ch">${E(r[2])}</h3>` : ''; c = r[2]; return h + art(id, r, r === hit ? { nm: false, open: true, hl: ho ? [ho] : [] } : { nm: false }); }).join(''); if (hit && fresh) { fresh = 0; (e.querySelector('.ar[open] .hl') || e.querySelector('.ar[open]')).scrollIntoView({ block: 'center' }); const a = e.querySelector('.ar[open]'); if (a.getBoundingClientRect().top < 0 && !e.querySelector('.hl')) a.scrollIntoView(); } });
  if (k === 'local') { const f = () => { const X = XL(), me = mine(); if (st.my) { st.my = 0; [st.a, st.b] = me || ['', '']; } const A = locals(''), on = on1 = me && st.a === me[0] && st.b === me[1], op = (v, l) => v.map(x => `<option${x === l ? ' selected' : ''}>${E(x)}</option>`).join(''); if ($('#lc')) $('#lc').innerHTML = `<div class="fl3"><label>시·도 <select data-la><option value="">전체</option>${op(Object.keys(X.a), st.a)}</select></label>${st.a ? `<label>기관 <select data-lb><option value="">전체</option>${op(Object.keys(X.a[st.a]), st.b)}</select></label>` : ''}<span class="sm">${A.length.toLocaleString()}개</span>${me && !on ? '<button type="button" class="btn" data-my>우리 기관 보기</button>' : ''}</div>${on ? `<p class="sm">${me[2]}</p>` : ''}${A.slice(0, st.all.x || 60).map(x => locRow(x)).join('')}${A.length > (st.all.x || 60) ? `<button type="button" class="btn mr1" data-all="x">더 보기 (${(A.length - (st.all.x || 60)).toLocaleString()}개 남음)</button>` : ''}`; }; window.LAWS_LOCAL ? f() : load('laws-local.js', f); }
}
const $ = s => document.querySelector(s);
/* 근거 글에서 맨 앞의 법령을 찾는다. findAll은 법령 번호(laws.js의 id)를 나온 차례로 돌려준다 */
let names = null, fresh = 0;
const fl = t => String(t).replace(/[\s「」『』·ㆍ,()]/g, '').toLowerCase();
function findAll(t) {
  if (!names) { names = []; for (const i of L.items) for (const n of new Set([i.n, ...i.al, ...i.docs.map(d => d.n)])) names.push([fl(n), i.id]); names.sort((a, b) => b[0].length - a[0].length); }
  let s = fl(t); const got = [];
  for (const [n, id] of names) { let p; while ((p = s.indexOf(n)) >= 0) { got.push([p, id]); s = s.slice(0, p) + '\u0001'.repeat(n.length) + s.slice(p + n.length); } }
  const m = s.match(/(^|[^\u0001])(시행령|시행규칙)제\d/); if (m && !got.some(g => g[0] <= m.index)) got.push([m.index, 'jibang']);
  return [...new Set(got.sort((a, b) => a[0] - b[0]).map(g => g[1]))];
}
/* 근거 글을 열 곳으로 바꾼다. 원문이 있으면 그 조문까지, 없으면 법령 소개로 */
const ref = t => {
  const id = findAll(t)[0]; if (!id) return null;
  if (id === 'jibang' || id === 'geonsan') { const m = /(시행령|시행규칙)?\s*(제\d+조(?:의\d+)?)(?:\s*제\d+항)?(?:\s*제(\d+)호)?/.exec(t); if (!m) return 'i:' + id; return `d:${(id === 'jibang' ? 'j' : 'g') + (m[1] === '시행령' ? 'y' : m[1] ? 'r' : 'l')}:${m[2]}${m[3] ? ':  ' + m[3] + '. ' : ''}`; }
  if (id === 'jip') { const m = /제\d+장(\s*제\d+절)?/.exec(t); return 'd:jp' + (m ? ':' + m[0].replace(/장\s*제/, '장 제') : ''); }
  return id === 'nak' ? 'd:nk' : 'i:' + id;
};
function draw() {
  if (U.on !== 'law') return; fetchText(); nav();
  $('#main').innerHTML = U.find('무엇이 궁금하세요? 예: 지역제한, 선금 비율, 시행령 36조', st.q) + (st.q ? `<div class="of"><span>자주 찾는 말</span>${OFT.map(x => `<button type="button" data-q="${x}">${x}</button>`).join('')}</div>` : '') + '<div id="ct" aria-live="polite"></div>'; part();
}
/* 나란히 놓인 주제나 기간만 바꿀 때는 목록이 보던 자리에 그대로 있게 하고 "뒤로"에도 쌓지 않는다 */
const side = v => !st.q && (two() && /^(home|t:)/.test(st.v) && /^t:/.test(v) || /^next/.test(st.v) && /^next/.test(v));
NW.addEventListener('change', () => { if (U.on === 'law' && !st.q && /^(home|t:)/.test(st.v)) draw(); });
const go = (v, back) => { if (side(v)) { const y = scrollY; st.v = v; draw(); scrollTo(0, y); return $('.t2 [aria-current]')?.focus({ preventScroll: true }); } if (v === 'etc' && where() === 'etc' && !st.q) return; if (!back && (st.v !== v || st.q)) st.hist.push([st.v, st.q, scrollY]); st.v = v; st.my = v === 'local'; st.q = ''; st.all = {}; st.open = ''; draw(); scrollTo(0, 0); };
const setq = q => { if (q && !st.q) st.hist.push([st.v, '', scrollY]); st.q = q; st.all = {}; nav(); part(); };
window.LAW2 = { draw, org() { if (st.v === 'local' && !st.q && on1) st.my = 1; draw(); }, go, ref, findAll, start(v) { st.hist = []; st.q = ''; st.all = {}; st.v = v; st.my = v === 'local'; fresh = 1; draw(); }, nav, input: setq,
  click(e) {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.v) go(d.v); else if ('my' in d) { st.my = 1; st.all = {}; part(); } else if (d.q) { $('#fq').value = d.q; setq(d.q); scrollTo(0, 0); } else if ('back' in d) { const h = st.hist.pop(); st.v = h[0]; st.q = h[1]; draw(); scrollTo(0, h[2]); }
    else if (d.all) { const y = scrollY; st.all[d.all] = (st.all[d.all] || { t: 5, a: 8, k: 5, l: 5, x: 60 }[d.all]) + (d.all === 'x' ? 100 : 20); part(); scrollTo(0, y); }
    else if (d.copy) { const [i, n] = d.copy.split('|'), r = LT[i].a[n]; U.copy(`${i === 'jp' || i === 'nk' ? DOC[i][1].replace(/ (적격심사 )?예규$/, '') : LT[i].n} ${r[0].replace(/\.$/, '')}(${r[1]})\n${r[3]}`); }
  },
  toggle(e) { const a = e.target; if (a.matches?.('.ar') && a.open && !a.querySelector('.tx')) { const i = a.dataset.i; a.insertAdjacentHTML('beforeend', body(i, LT[i].a[a.dataset.n], JSON.parse(a.dataset.h), st.q)); } },
  change(e) { const d = e.target.dataset; if ('la' in d) { st.a = e.target.value; st.b = ''; st.all = {}; part(); } else if ('lb' in d) { st.b = e.target.value; st.all = {}; part(); } } };
})();
