/* 왼쪽 메뉴. 모든 화면이 함께 쓴다. MENU.render({ id 화면, t 제목, nt 작은 글, bf 메뉴 앞에 넣을 것, k 상위 항목들, cur 지금 항목, fol 굴리면 따라갈지, h 메뉴 대신 넣을 것, pick 상위를 카드로 나란히 두고 고른 것의 하위만 아래에 보일 때 그 하위의 묶음 이름, mid 카드와 하위 사이에 넣을 것, flat 상위 항목을 하위처럼 작은 줄로 보일지 })
   항목은 { id, n 이름, no 번호, ic 그림 이름, d 이름 아래 작은 글, l 카드에서 줄을 나눈 이름, tt 줄이기 전 이름, off 흐리게(1 지금 조건에 없음, 2 뺀 구역), done 마침, r 오른쪽 표시, at 단추 속성, j 화면 안 자리, far 다른 화면의 자리인지, g 묶음 이름인지, b 굵게 보일 묶음, s 굵은 묶음 안의 항목, fn 묶음 밖에서 부를 이름, tp 하위 항목들 위에 넣을 것, k 하위 항목들이나 그것을 돌려주는 함수 }. 하위의 id는 '상위>하위'로 쓴다.
   누르면 하던 대로 그 단추의 data-act나 data-v가 일하고, 여기서는 여닫기만 맡는다 */
(function () {
'use strict';
const $ = s => document.querySelector(s), E = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const svg = p => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${p}"/></svg>`, CK = svg('M5 12.5l4.5 4.5L19 7.5');
/* 항목 앞의 그림. 차례가 있는 화면(공고문 작성, 일괄작성)은 그림 대신 번호를 쓴다. m으로 시작하는 것은 위 메뉴(min은 공고문 작성)의 그림과 같으니 index.html, app.js와 함께 고친다. sw, sf, sp는 공고 목록의 세 상태로, app.js의 HI가 쓰는 견출지 그림과 같다 */
const IC = { ai: 'M5 9.5h14v9.5H5zM12 9.5V6M12 3.2a1.4 1.4 0 100 2.8 1.4 1.4 0 000-2.8zM9.3 13v2.4M14.7 13v2.4M2.6 12.8v3M21.4 12.8v3', mbbs: 'M4 4.5h16V16h-9l-4.5 4v-4H4zM8 8.5h8M8 12h5', ball: 'M4 4h7v7H4zM4 14h7v6H4zM14.5 5H20M14.5 9H20M14.5 15H20M14.5 19H20', bn: 'M4 9v6h3l9 4V5L7 9zM19 10v4M8 15l1.5 5h2.5', bq: 'M12 3.5a8.5 8.5 0 00-7.3 12.9L3.5 20.5l4.2-1.2A8.5 8.5 0 1012 3.5zM9.7 9.8a2.4 2.4 0 113.3 2.2c-.7.3-1 .8-1 1.5M12 16v.1', bf: 'M3.5 4h12v8.5h-8l-4 3zM18.5 9H21v11l-3.5-3H9v-2', be: 'M7 18v-5a5 5 0 0110 0v5M4.5 21v-3h15v3zM12 2.5v2M4.5 5.5L6 7M19.5 5.5L18 7', bme: 'M4 20l1-4.5L16 4.5l3.5 3.5L8.5 19zM13.5 7l3.5 3.5M13 20h7', table: 'M4 4h16v16H4zM4 9.3h16M4 14.6h16M9.5 4v16', srch: 'M10.5 17a6.5 6.5 0 100-13 6.5 6.5 0 000 13zM15.3 15.3L20 20', st1: 'M4 20h16M6.5 20v-7M12 20V5M17.5 20v-10', mstat: 'M4 20h16M6.5 20v-7M12 20V5M17.5 20v-10', st2: 'M12 21s-6.5-6-6.5-11a6.5 6.5 0 0113 0c0 5-6.5 11-6.5 11zM12 12.5a2.5 2.5 0 100-5 2.5 2.5 0 000 5z', sw: 'M4 20l1-4.5L16 4.5l3.5 3.5L8.5 19zM13.5 7l3.5 3.5', sf: 'M6 3h8l4 4v14H6zM9 13.5l2.2 2.2 4-4.2', sp: 'M5 12.5l4.5 4.5L19 7.5', mpost: 'M4 14v6h16v-6M12 16V4M7 9l5-5 5 5', mhome: 'M5 4h14v16H5zM8.5 8.5h7M8.5 12h7M8.5 15.5h4', min: 'M4 20l1-4.5L16 4.5l3.5 3.5L8.5 19zM13.5 7l3.5 3.5', mbat: 'M8 8h12v12H8zM16 8V4H4v12h4M11 12h6M11 16h6', mtpl: 'M4 4h16v16H4zM4 9h16M9 9v11', mrule: 'M4 6h10M4 11h7M4 16h5M11.5 20l.7-3.2L19 10l2.5 2.5-6.8 6.8z', mlaw: 'M12 6c-2-1.5-4.5-2-8-2v14c3.5 0 6 .5 8 2 2-1.5 4.5-2 8-2V4c-3.5 0-6 .5-8 2zM12 6v14', morg: 'M4 7h9M17 7h3M4 17h3M11 17h9M13 7a2 2 0 104 0 2 2 0 00-4 0M7 17a2 2 0 104 0 2 2 0 00-4 0', star: 'M12 4l2.4 5 5.6.7-4.1 3.8 1.1 5.5-5-2.8-5 2.8 1.1-5.5L4 9.7l5.6-.7z', gavel: 'M13.5 3.5l7 7M11.5 5.5l7 7M12.5 4.5l-5.5 5.5 6 6 5.5-5.5M10 13l-6.5 6.5M12.5 21h8', won: 'M6 3h9l4 4v14H6zM15 3v4h4M9 11l1.6 6L12.5 12l1.9 5L16 11M8.5 13.5h8', list: 'M5 4h14v16H5zM8.5 8.5h7M8.5 12h7M8.5 15.5h4', pen: 'M4 20l1-4.5L16 4.5l3.5 3.5L8.5 19zM13.5 7l3.5 3.5', check: 'M9 6h11M9 12h11M9 18h11M3.5 6l1.3 1.3L7 5M3.5 12l1.3 1.3L7 11M3.5 18l1.3 1.3L7 17', cond: 'M4 4.5h6v6H4zM5.6 7.4l1.2 1.2 2-2.3M4 13.5h6v6H4zM13.5 7.5H20M13.5 16.5H20', grid: 'M4 4h6.5v6.5H4zM13.5 4H20v6.5h-6.5zM4 13.5h6.5V20H4zM13.5 13.5H20V20h-6.5z', chat: 'M4 5h16v11H10l-4 4v-4H4zM8 9h8M8 12h5', book: 'M12 6v14M12 6C10 4.5 7 4 4 4v14c3 0 6 .5 8 2 2-1.5 5-2 8-2V4c-3 0-6 .5-8 2z', town: 'M4 21V10l8-5 8 5v11zM4 21h16M9 21v-5h6v5M8 12h1M15 12h1', cal: 'M4 6h16v14H4zM4 10h16M8 3.5V6M16 3.5V6M12 12.5v2.5l2 1.5', doc: 'M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 15.5h6', flag: 'M6 21V4M6 5h11l-2.5 4L17 13H6', play: 'M12 3.5a8.5 8.5 0 100 17 8.5 8.5 0 000-17zM10 8.5l5.5 3.5-5.5 3.5z', hand: 'M9 12V5.5a1.5 1.5 0 013 0V11l5 1.2c1.3.3 2 1.2 1.8 2.5l-.8 4.3a2.5 2.5 0 01-2.5 2H11c-.9 0-1.6-.4-2.1-1.1L5.5 15.2c-.9-1.3.8-2.8 2-1.7L9 15zM5 7.5a5.5 5.5 0 0111 0', way: 'M6 4.5a2 2 0 100 4 2 2 0 000-4zM18 15.5a2 2 0 100 4 2 2 0 000-4zM8 6.5h7a3 3 0 010 6H9a3 3 0 000 5h7', screen: 'M3.5 5h17v11h-17zM9 20h6M12 16v4M7 9h5M7 12h8', ask: 'M12 3.5a8.5 8.5 0 100 17 8.5 8.5 0 000-17zM9.5 9.5a2.5 2.5 0 113.5 2.3c-.7.3-1 .8-1 1.7M12 16.5v.1', warn: 'M12 4l9 16H3zM12 10v5M12 17.5v.1', knob: 'M4 7h9M17 7h3M15 5v4M4 17h3M11 17h9M9 15v4M4 12h16', color: 'M12 3.5a8.5 8.5 0 000 17c1.5 0 2-1 1.5-2.2-.5-1.3.3-2.3 1.7-2.3H18a2.5 2.5 0 002.5-2.5c0-5.5-3.8-10-8.5-10zM8 10v.1M12 7.5v.1M16 10v.1' };
const KEY = 'gongo_menu', nav = () => $('#toc'), kids = x => typeof x.k === 'function' ? (x.kk = x.kk || x.k()) : x.k || [], up = id => id.includes('>') ? id.slice(0, id.lastIndexOf('>')) : '', path = id => { const a = []; for (; id; id = up(id)) a.unshift(id); return a; };
/* open 열린 것, pin 화살표로 직접 연 것(다른 항목으로 가도 닫지 않음), pick 눌러서 간 자리(다시 굴릴 때까지 그 항목을 지금 항목으로 둠), first 두 번 누르기의 첫 번째 */
let sp = null, cur = '', last = '', open = new Set(), pin = new Set(), pick = null, first = null, rail = false;
try { rail = localStorage.getItem(KEY) === '1'; } catch (e) { }
const all = (L, f, o = []) => { L.forEach(x => { if (f(x)) o.push(x); if (x.k) all(kids(x), f, o); }); return o; }, get = id => { let L = sp.k, x; path(id).forEach(i => { x = L.find(y => y.id === i); L = x ? kids(x) : []; }); return x; };
/* id까지의 길을 열고, 같은 층에 열려 있던 것은 화살표로 연 것만 빼고 닫는다 */
const reveal = id => path(id).forEach((i, n, P) => { [...open].forEach(o => { if (o !== i && up(o) === up(i) && !pin.has(o)) shut(o); }); if (n < P.length - 1) open.add(i); });
/* 닫을 때는 그 안에 열려 있던 묶음도 함께 닫는다 */
const shut = id => [...open].forEach(o => { if (o === id || o.startsWith(id + '>') && !pin.has(o)) open.delete(o); });
const drop = id => { open.delete(id); pin.delete(id); };
/* 지금 화면 안의 자리로 가는 항목들 */
const spots = () => all(sp.k.filter(x => x.j || x.id === path(sp.cur)[0]), x => x.j);
const follow = () => {
  const L = spots().map(x => [x, document.getElementById(x.j)]).filter(x => x[1] && !x[1].hidden); if (!L.length) return sp.cur || '';
  if (pick) { if ((pick.y === null || Math.abs(scrollY - pick.y) < 4) && L.some(x => x[0].id === pick.id)) return pick.id; if (pick.y !== null) pick = null; }
  const f = document.querySelector('#main>.fb'), y = f && getComputedStyle(f).position === 'sticky' ? Math.max(200, f.getBoundingClientRect().bottom + 30) : 200;
  let on = L[0]; L.forEach(x => { if (x[1].getBoundingClientRect().top < y) on = x; }); return on[0].id;
};
const full = x => x.fn || x.n;
const row = (x, lv) => {
  const has = !!x.k, op = has && open.has(x.id), me = x.id === cur, inn = me || cur.startsWith(x.id + '>'), on = me || (inn && lv > 1 && !op), c = lv === 1 ? 'm1' : x.g ? 'mg' : 'm2' + (x.b ? ' mb' : x.s ? ' m3' : '') + (x.off ? ' off' + x.off : ''), n = E(x.n), here = lv === 1 && inn && !op && !me ? full(get(cur)) : lv === 1 && x.d;
  const h = `<div class="mr ${c}${lv === 1 && inn ? ' cur' : ''}${on ? ' on' : ''}${x.done && !inn ? ' done' : ''}"><button type="button" class="nb" data-mi="${E(x.id)}" ${x.at || ''} title="${E(x.tt || x.n)}"${me ? ' aria-current="page"' : ''}>${lv === 1 && x.ic ? `<b class="pi">${svg(IC[x.ic])}</b>` : ''}${lv > 1 && x.ic ? `<b class="si">${svg(IC[x.ic])}</b>` : ''}${x.no ? `<b>${x.done && !inn ? CK + '<span class="vh">마침</span>' : E(x.no)}</b>` : ''}<span class="ml">${n}${here ? `<small>${E(here)}</small>` : ''}</span>${x.r || ''}</button>${has ? `<button type="button" class="ma" data-ma="${E(x.id)}" aria-expanded="${op}" aria-label="${n} ${op ? '닫기' : '열기'}"></button>` : ''}</div>`;
  const k = op ? kids(x).map(y => row(y, lv + 1)).join('') : ''; return lv === 1 ? `<div class="mp1">${h}${k && `${x.tp || ''}<div class="mks">${k}</div>`}</div>` : h + k;
};
/* 카드: 둘 가운데 하나를 고르는 화면(틀 만들기). 여닫지 않고, 고른 카드의 하위 항목만 아래에 둔다 */
const cards = () => {
  const t = path(cur)[0], p = get(t);
  return `<div class="pcs" role="group" aria-label="${E(sp.t)} 고르기">${sp.k.map(x => `<button type="button" class="nb" data-mi="${E(x.id)}" ${x.at || ''} aria-pressed="${x.id === t}">${svg(IC[x.ic])}<span>${x.l || E(x.n)}</span>${x.r || ''}</button>`).join('')}</div>${sp.mid || ''}${p && kids(p).length ? `<p class="pch">${E(p.n)} ${E(sp.pick)}</p><div class="pck">${kids(p).map(y => row(y, 2)).join('')}</div>` : ''}`;
};
function paint() {
  const e = nav(), y = e.scrollTop, a = document.activeElement, f = e.contains(a) && [a.dataset.mi, a.dataset.ma, a.id], op = e.classList.contains('op'), c = sp.h ? null : get(cur), p = c && get(path(cur)[0]);
  document.documentElement.classList.toggle('rail', rail && !!sp.t);
  const t = rail ? '왼쪽 메뉴 펴기' : '왼쪽 메뉴 접기', lb = c ? (p !== c ? `<small>${E(p.n)}</small>` : '') + E(full(c)) : E(sp.lb || sp.t);
  e.innerHTML = `<button type="button" class="mt" data-nv aria-expanded="${op}"><span>${lb}</span><em>${op ? '닫기' : '펼치기'}</em></button>` + (sp.t ? `<p class="hd"><span>${E(sp.t)}</span><button type="button" data-rl title="${t}" aria-label="${t}" aria-expanded="${!rail}">${svg(rail ? 'M5 5v14M10 12h9M15 8l4 4-4 4' : 'M5 5v14M19 12h-9M14 8l-4 4 4 4')}</button></p>` : '') + (sp.nt ? `<p class="nt">${E(sp.nt)}</p>` : '') + (sp.bf || '') + (sp.h || `<div class="ms${sp.id === 'work' ? ' stn' : ''}">${sp.pick && sp.k.length ? cards() : sp.flat ? `<div class="mks mfl">${sp.k.map(x => row(x, 2)).join('')}</div>` : sp.k.map(x => row(x, 1)).join('')}</div>`);
  e.scrollTop = y; if (f) [...e.querySelectorAll('button,select')].find(b => f[0] ? b.dataset.mi === f[0] : f[1] ? b.dataset.ma === f[1] : f[2] && b.id === f[2])?.focus({ preventScroll: true });
}
/* 지금 항목이 메뉴 안에서 가려지면 보이게 */
const seen = () => { const n = nav(), e = n.querySelector('.on') || n.querySelector('.cur'); if (!e || n.scrollHeight <= n.clientHeight) return; const a = e.getBoundingClientRect(), b = n.getBoundingClientRect(); if (a.top < b.top + 8) n.scrollTop += a.top - b.top - 60; else if (a.bottom > b.bottom - 8) n.scrollTop += a.bottom - b.bottom + 60; };
function render(s) {
  const o = sp; sp = s; if (s.h) { cur = last = ''; return paint(); }
  if (!o || o.id !== s.id) { open = new Set(); pin = new Set(); nav().classList.remove('op'); nav().scrollTop = 0; if (pick && pick.y !== null) pick = null; }
  /* 고를 항목이 없으면(기관을 고르기 전) 좁은 화면에서도 펼쳐 둔다 */
  if (!s.k.length) nav().classList.add('op'); else if (o && o.id === s.id && !o.h && !o.k.length) nav().classList.remove('op');
  cur = s.fol ? follow() : s.cur || ''; const k = s.id + '|' + cur;
  if (k !== last) { const same = o && o.id === s.id && s.fol && path(last.split('|')[1])[0] === path(cur)[0]; if (!same) { reveal(cur); if (get(cur)?.k) open.add(cur); } else path(cur).slice(1).length && reveal2(cur); last = k; paint(); seen(); } else paint();
}
/* 같은 상위 안에서 따라 움직일 때는 닫아 둔 상위를 다시 열지 않는다 */
const reveal2 = id => { const t = path(id)[0], was = open.has(t); reveal(id); if (!was) open.delete(t); };
function spy() { if (!sp || sp.h || !sp.fol) return; const c = follow(); if (c === cur) return; cur = c; last = sp.id + '|' + c; reveal2(c); paint(); seen(); }
const toggle = (id, by) => { if (sp.pick) return; if (open.has(id)) drop(id); else { open.add(id); if (by) pin.add(id); } paint(); };
const settle = () => { if (!pick || pick.y !== null) return; if (pick.w !== scrollY) { pick.w = scrollY; tm = setTimeout(settle, 120); return; } pick.y = scrollY; spy(); }; let tm;
document.addEventListener('click', e => {
  const n = nav(); if (!sp || !n.contains(e.target)) { first = null; return; } const b = e.target.closest('button'), stop = () => e.stopImmediatePropagation();
  /* 두 번 누르면, 첫 번째에 열려 있던 상위 항목만 닫는다. 첫 번째에 줄이 밀려도 처음 누른 것을 기준으로 한다 */
  if (e.detail > 1 && first) { stop(); if (e.detail === 2 && first.was) { drop(first.id); paint(); } return; }
  first = null; if (!b) return; const d = b.dataset; if (e.detail > 1 && d.mi) return stop(); /* 화면이 바뀐 뒤 같은 자리에 온 다른 항목이 눌리지 않게 */
  if ('nv' in d) { stop(); n.classList.toggle('op'); return paint(); }
  if ('rl' in d) { stop(); rail = !rail; try { localStorage.setItem(KEY, rail ? '1' : ''); } catch (x) { } paint(); return dispatchEvent(new Event('resize')); }
  if (d.ma) { stop(); return toggle(d.ma, 1); }
  if (!d.mi) return; const x = get(d.mi); if (!x) return;
  if (x.k) { first = { id: x.id, was: open.has(x.id) }; reveal(x.id); open.add(x.id); } else n.classList.remove('op');
  pick = null; clearTimeout(tm); if (x.j || x.far) { pick = { id: x.id, y: null }; tm = setTimeout(settle, 900); }
  dirty = 1;
}, true);
/* 누른 단추의 일이 끝난 뒤에 메뉴를 다시 그린다 */
let dirty = 0; addEventListener('click', () => { if (!dirty) return; dirty = 0; if (sp.h) return; spy(); paint(); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav().classList.contains('op')) { nav().classList.remove('op'); return paint(); }
  const L = [...nav().querySelectorAll('.nb')], i = L.indexOf(document.activeElement); if (i < 0) return; const id = L[i].dataset.mi, x = get(id), at = k => { const b = [...nav().querySelectorAll('.nb')].find(y => y.dataset.mi === k); if (b) b.focus(); };
  if (sp.pick && !up(id) && /^Arrow(Left|Right)$/.test(e.key)) { const n = sp.k[sp.k.indexOf(x) + (e.key === 'ArrowRight' ? 1 : -1)]; if (n) { e.preventDefault(); at(n.id); } return; }
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); L[i + (e.key === 'ArrowDown' ? 1 : -1)]?.focus(); }
  else if (e.key === 'ArrowRight' && x.k && !open.has(id)) { e.preventDefault(); toggle(id, 1); }
  else if (e.key === 'ArrowLeft') { e.preventDefault(); if (x.k && open.has(id)) toggle(id); else if (up(id)) at(up(id)); }
});
addEventListener('scroll', spy, { passive: true }); addEventListener('scrollend', () => { clearTimeout(tm); settle(); });
/* 화면의 맨 앞 항목인지. 맨 앞으로 갈 때는 화면 꼭대기까지 올린다 */
const isTop = j => { const L = sp && !sp.h ? spots() : []; return !!L.length && L[0].j === j; };
window.MENU = { render, paint, isTop, CK, ic: k => svg(IC[k]), state: () => ({ cur, open: [...open], rail }) };
})();
