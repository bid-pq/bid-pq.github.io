/* 작성규칙 화면(보기 전용). RULEVIEW(el, 열 항목·규칙 번호, { law 근거 글을 단추로, kind 공고 종류, nm 기관 이름, s(종류) 보기 공고 }).
   항목은 기관 틀로 보기 공고문을 만들어 어느 문장이 맡는지 찾는다. 문장과 규칙은 rules.js의 REQ와 book() */
(function () {
'use strict';
const E = t => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const flat = t => String(t).replace(/[\s「」『』·ㆍ,()]/g, '').toLowerCase(), G = GEN;
const mark = t => E(t).replace(/\[([^\[\]]{1,24})\]/g, '<u class="tk">$1</u>').replace(/\n/g, '<br>');
/* 시행령 제36조 각 호와 그것을 맡는 규칙(REQ의 id)이나 자료 칸(@). 시설공사에 쓰지 않는 호는 뺐다 */
const L36 = [[1, '입찰에 부치는 사항', '@name'], [2, '입찰 또는 개찰의 장소 및 일시', '@sub @open'], [3, '현장설명에 관한 사항', 'site'], [4, '입찰참가자의 자격에 관한 사항', '@qual gen'], [5, '입찰보증금의 납부 및 세입조치', 'bond'], [6, '낙찰자 결정방법, 서류 제출일, 통보예정일', 'award docs ntc'], [7, '계약의 이행예정기간', '@period'], [8, '계약하려는 조건을 공시하는 장소', 'terms'], [9, '입찰무효에 관한 사항', 'void'], [10, '서류의 열람·교부 장소와 교부비용', 'view'], [11, '추가정보를 입수할 수 있는 기관', '@tel'], [13, '전자입찰로 제출한다는 내용', 'elec'], [14, '공동계약이 가능하다는 뜻과 이행방식', 'joint'], [17, '입찰참가 등록 및 관련 서류', '#'], [18, '이의신청 방법', 'obj'], [19, '비리·불공정행위 신고', 'rep'], [20, '원가 책정기준, 일반관리비율, 이윤율', 'cost']];
/* 소액수의: 근거가 다른 세 묶음 [묶음, 이름, 자료 칸이나 규칙, 근거, 조건]. 5 집행기준 제5장이 정한 것, 36 소액수의에 적으라는 조문은 없지만 입찰공고 기준에 맞춰 넣는 것 */
const J5 = '집행기준 제5장 제3절', L5 = () => [[5, '견적서 제출기간과 개찰 일시·장소', '@sub @open', J5], [5, 'elec'], [5, '견적 참가자격과 지역제한', '@qual gen', '시행령 제32조, ' + J5], [5, 'award'], [5, 'bar'], [5, 'void'], [5, 'view'],
  [36, '견적에 부치는 사항', '@name', 1], [36, '공사기간', '@period', 7], [36, 'site'], [36, 'terms'], [36, '문의처', '@tel', 11], [36, '나라장터 이용자 등록과 관련 서류', '#', 17], [36, 'joint', , , '공동계약을 허용할 때']].map(([g, a, ids, ref, cd]) => { const q = !ids && G.REQ.find(r => r.id === a), n = q && G.rn(q, '수'); return { g, nm: n ? n[0] : a, ids: (ids || a).split(' '), ref: n ? n[1] : ref > 0 ? `입찰공고 기준(시행령 제36조 제${ref}호)` : ref, cd: cd || '' }; });
const Q5 = k => k === '수';
const RV = k => GD.rv[k] || GD.rv.적;
const IN = new Set(L36.flatMap(x => x[2].split(' '))), WH = ['urg', 'dif', 'lng', 'unt', 'tec'], SAY = { data: '공사 정보로 채움', org: '정해진 문장', add: '정해진 문장', part: '정해진 문장' };
let B = null;
/* v 보는 것(i 필수 항목, r 권장 항목, f 교정 규칙), k 공고 종류, q 찾는 말, m 필수 항목을 나누는 방법(c 항상·조건부, t 주제별. 다음에 열 때도 그대로) */
let st = { v: 'i', k: '적', q: '', m: 'c' }; const KEY = 'gongo_rule'; try { if (localStorage.getItem(KEY) === 't') st.m = 't'; } catch (e) { }
const book = () => B || (B = G.book());
/* 고친 이유나 넣은 항목 번호로 찾기 */
const find = x => { const b = book(); if (x[0] === '+') { const r = b.add.find(r => r.k === x.slice(1)); return r ? r.k : ''; } const f = b.fix.find(r => x.split(' / ')[0] === r.why); return f ? f.k : ''; };
/* 어떤 조건에서든 이 종류의 공고에 들어갈 수 있는 항목인지 */
const VAR = [{}, { type: '종합', est: '6000000000', _base: '' }, { type: '종합', est: '12000000000', _base: '' }, { type: '전문', newrep: '유지보수', lics: ['도장·습식·방수·석공사업'] }, { type: '전기' }, { urgent: true, lng: true, unt: true, tec: true }, { site: 'hold' }, { joint: 'yes' }, { notice: '2027-01-04' }];
const ever = (r, s) => VAR.some(v => { const x = Object.assign({}, s, v); try { return !r.on || r.on(x, G.calc(x)); } catch (e) { return false; } });
function items(s) {
  const d = G.build(s, 'B'), c = d.c, it = d.secs.flatMap(z => z.items.map(i => Object.assign({ z: `${z.no} ${z.h}` }, i))), all = it.map(x => x.t).join(' ');
  const pick = f => it.filter(f).slice(0, 3).map(i => [i.k[0] === '+' && i.src !== 'law' ? 'add' : i.k[0] === '@' ? 'data' : 'org', i.z, i.t || '(금액표)']), body = i => i.k[0] !== '@';
  const one = id => {
    if (id[0] === '@') return pick(i => i.k.startsWith(id));
    if (id === '#') return pick(i => body(i) && /참가\s?(자격)?\s?(신청|등록)|등록증/.test(i.t)).concat(pick(i => i.t.includes('등록'))).slice(0, 1);
    const r = G.REQ.find(r => r.id === id); if (r.on && !r.on(s, c)) return null;
    if (id === 'elec') { const e = pick(i => body(i) && /전자(조달시스템|입찰서|견적서).{0,40}제출|전자(입찰|견적)[^특유]{0,30}(제출|공사|대상)/.test(i.t)); if (e.length) return e.slice(0, 1); }
    const a = pick(i => i.k[0] === '+' && (i.k === '+' + id || i.k.slice(1).replace(/\d$/, '') === id)); if (a.length) return a;
    return pick(i => i.k[0] !== '+' && r.test(i.z + ' ' + i.t, s, c)).slice(0, 1).concat(r.test(all, s, c) ? [['org', '', '']] : []).slice(0, 1);
  };
  const must = r => typeof r.must === 'function' ? !!r.must(s, c) : !!r.must, bk = id => book().add.find(r => r.k === 'r' + id), kn = s.kind === '적' ? '적격심사' : '소액수의';
  const q5 = Q5(s.kind), l5 = q5 && L5(), IN5 = q5 && new Set(['bond', 'obj', ...l5.flatMap(x => x.ids)]), nr = r => G.rn(r, s.kind), IN1 = IN5 || IN;
  const mk = r => ({ ids: [r.id], nm: nr(r)[0], ref: nr(r)[1], x: one(r.id) || [] }), rest = G.REQ.filter(r => !IN1.has(r.id) && !WH.includes(r.id)), on = r => !r.on || r.on(s, c);
  const when = r => { const b = bk(r.id), t = (b.ts.find(y => y[0] === kn) || b.ts.find(y => !y[0]) || [])[1]; return t ? { ids: [r.id], nm: nr(r)[0], ref: nr(r)[1], on: b.on, x: [['when', '', t]] } : null; };
  const five = g => l5.filter(x => x.g === g).map(x => { const y = x.ids.map(one); return { ...x, x: y.filter(Boolean).flat(), no: y.every(v => v === null) }; });
  return { g: q5 ? five(36) : [], a: q5 ? five(5) : L36.map(([n, nm, ids]) => { const l = ids.split(' '), x = l.map(one); return { n, ids: l, nm, ref: `시행령 제36조 제${n}호`, x: x.filter(Boolean).flat(), no: x.every(v => v === null) }; }),
    b: rest.filter(r => on(r) && must(r)).map(mk), r: rest.filter(r => on(r) && !must(r)).map(mk),
    w: G.REQ.filter(r => !IN1.has(r.id) && (WH.includes(r.id) || !on(r)) && ever(r, s)).map(when).filter(Boolean) };
}
/* 조건이 있는 항목의 조건. 제36조는 호의 글에 적힌 조건(W36), 나머지는 book()의 on에서 공고 종류를 뺀 글. 늘 들어가는 항목은 빈 글.
   제13호(전자입찰)도 조건이 있지만 나라장터로 내는 공고만 만들므로 늘 들어간다 */
const W36 = { 14: '공동계약을 허용할 때' }, cond = x => x.cd != null ? x.cd : x.n ? W36[x.n] || '' : (book().add.find(r => r.k === 'r' + x.ids[0]).on || '').replace(/^(적격심사|소액수의), /, '').replace(/^(모든 공고|적격심사|소액수의)$/, ''), some = (x, d) => d.w.includes(x) || !!cond(x);
/* 주제별 묶음 [이름, 항목]. 적격심사의 숫자는 시행령 제36조의 호, 소액수의의 @와 #은 L5의 첫 칸, 글자는 REQ의 id. 규칙을 더하면 여기에도 넣는다(시험 r6.js가 빠진 것을 찾는다) */
const TP = k => Q5(k) ? [['공사와 일정', '@name rat @sub site @period lng unt'], ['참가 자격', '@qual joint # tax bar tec'], ['견적과 계약상대자', 'elec award void dif'], ['계약 조건과 금액', 'terms insA insB osh'], ['하도급과 노무', 'su1 su2 su3 dir nomu egov card mach'], ['문의와 청렴', 'view @tel clean']] : [['공사와 일정', '1 rat 2 3 7 urg lng unt'], ['참가 자격', '4 14 17 tax bar tec'], ['입찰과 낙찰', '13 bill 5 9 6 npc dif'], ['계약 조건과 금액', '8 20 insA insB osh'], ['하도급과 노무', 'su1 su2 su3 dir nomu egov card mach'], ['문의·청렴·신고', '10 11 18 19 clean']];
/* 화면의 묶음 [{ n 이름, s 설명, l [[작은 제목, 항목들]], q 번호를 차례로 매김, c 조건을 적음 }] */
const groups = (d, k, v, m) => {
  if (v === 'r') return [{ n: '권장 항목', s: '필수는 아니지만 넣으면 좋은 항목', l: [['', d.r]] }];
  const all = [...d.a, ...d.g, ...d.b, ...d.w];
  if (m === 't') return TP(k).map(([n, t]) => ({ n, q: 1, c: 1, l: [['', t.split(' ').map(z => all.find(x => +z ? x.n === +z : !x.n && (x.ids[0] === z || x.ids[1] === z && z[0] !== '@'))).filter(Boolean)]] }));
  if (Q5(k)) {
    const no = a => a.filter(x => !some(x, d)), c = { n: '조건부 필수', s: '아래 조건에 맞는 공사에만 들어감', q: 1, c: 1, l: [['', d.a.concat(d.b, d.g).filter(x => some(x, d)).concat(d.w)]] }, a5 = ['시행령 제30조와 집행기준 제5장이 정한 것', no(d.a)], b5 = ['다른 법령·예규가 정한 것', no(d.b)];
    return [{ n: '항상 필수', s: '모든 소액수의 공고문에 들어감', q: 1, l: [a5, b5] }, c, { n: '입찰공고에 맞춘 항목', s: '소액수의에 적으라는 조문은 없지만 입찰공고처럼 넣음', q: 1, l: [['', no(d.g)]] }];
  }
  return [{ n: '항상 필수', s: '모든 적격심사 공고문에 들어감', l: [['시행령 제36조', d.a.filter(x => !some(x, d))], ['다른 법령·예규', d.b.filter(x => !some(x, d))]] }, { n: '조건부 필수', s: '아래 조건에 맞는 공사에만 들어감', q: 1, c: 1, l: [['', d.a.concat(d.b).filter(x => some(x, d)).concat(d.w)]] }];
};
/* 넣은 문장만 있으면 틀에 없던 항목, 틀에 있던 문장과 섞여 있으면 일부만 없던 항목 */
const tag = x => x.no ? ['off', '해당 없음'] : !x.x.length ? ['off', '틀에서 못 찾음'] : x.x.every(y => y[0] === 'add') ? ['add', SAY.add] : x.x.some(y => y[0] === 'add') ? ['part', SAY.part] : x.x[0][0] === 'when' ? ['', '해당할 때만'] : ['', x.x.some(y => y[0] === 'org') ? SAY.org : SAY.data];
function view(el, id, o) {
  const b = book(), base = window.LAWS ? LAWS.info.base.split('-').map(Number).join('. ') + '.' : '', memo = {};
  const get = k => memo[k] || (memo[k] = RV(k)), has = k => [...get(k).a, ...get(k).g, ...get(k).b, ...get(k).r, ...get(k).w].some(x => x.ids.includes(id.slice(1)));
  if (id) { st.q = ''; st.v = id[0] === 'r' ? 'i' : 'f'; st.k = o.kind; if (st.v === 'i') { if (!has(st.k)) st.k = st.k === '적' ? '수' : '적'; if (get(st.k).r.some(x => x.ids.includes(id.slice(1)))) st.v = 'r'; } }
  st.k = st.k || o.kind;
  const row = (x, n, z) => { const t = tag(x), cn = z.c ? cond(x) : '', wh = cn && !x.nm.startsWith(cn), y = x.x.filter(v => v[2]), hit = id && id[0] === 'r' && x.ids.includes(id.slice(1)), k = [...new Set(x.ids)].map(i => b.add.find(r => r.k === 'r' + i)).find(r => r && r.mw);
    return `<details class="it"${hit ? ' id="rl-hit" open' : ''}><summary><span class="no">${x.n && !z.q ? x.n + '호' : n + 1}</span><b>${E(x.nm)}${wh ? `<small>${E(cn)}</small>` : ''}</b><span class="rf">${E(x.ref)}</span><span class="tg1 ${t[0]}">${t[1]}</span></summary><div class="bd2">${x.no ? '<p>이 종류의 공고에는 넣지 않습니다.</p>' : y.length ? y.map(v => `<p><small>${v[1] ? E(v[1]) + ' · ' : ''}${v[0] === 'when' ? E(x.on) + '일 때 들어갑니다' : SAY[v[0]]}</small>${mark(v[2])}</p>`).join('') : x.x.length ? '<p>공고문의 여러 문장에 나뉘어 들어 있습니다.</p>' : '<p>이 틀에서 맡는 문장을 찾지 못했습니다. 필요하면 틀 만들기에서 문장을 넣으세요.</p>'}${k && t[0] !== 'off' ? `<p><small>${E(k.mw)}</small></p>` : ''}<p>근거: ${o.law(x.ref)}</p></div></details>`; };
  const gp = (g, i, f) => { let no = 0; const l = g.l.map(y => [y[0], f(y[1])]).filter(y => y[1].length); return l.length ? `<section class="gp" id="gp${i}"><h3>${g.n}${g.s ? `<small>${g.s}</small>` : ''}</h3>${l.map(([h, a]) => (h ? `<h4>${h}</h4>` : '') + a.map((x, n) => row(x, g.q ? ++no - 1 : n, g)).join('')).join('')}</section>` : ''; };
  const draw = () => {
    const w = st.q.trim().split(/\s+/).map(flat).filter(Boolean), ok = a => { const t = flat(a.join(' ')); return w.every(x => t.includes(x)); }, d = st.v === 'f' ? null : get(st.k);
    const f = a => a.filter(x => ok([x.nm, x.ref, x.on || '', ...x.x.map(y => y[2])]));
    el.querySelector('.ld').textContent = st.v === 'r' ? '법령이 꼭 적으라고 한 것은 아니지만 넣으면 좋은 항목입니다. 공고문에 없으면 넣고, 필요 없으면 공고문 편집에서 뺍니다.' : st.v === 'i' ? (st.k === '수' ? '법령과 예규가 정한 항목과 입찰공고에 맞춰 넣는 항목입니다. ' : '법령과 예규가 공고문에 적으라고 정한 항목입니다. ') + '항목을 누르면 공고문에 들어간 문장이 나옵니다.' : '공고문에 옛 표현이 있으면 지금 법령과 예규에 맞게 고치는 규칙입니다. 고친 곳은 공고문 편집에서 하나씩 되돌릴 수 있습니다.';
    el.querySelectorAll('[data-w]').forEach(x => x.setAttribute('aria-pressed', x.dataset.w === st.v)); el.querySelectorAll('[data-rk]').forEach(x => x.setAttribute('aria-pressed', x.dataset.rk === st.k));
    el.querySelector('.kd').hidden = st.v === 'f';
    const cnt = v => groups(get(st.k), st.k, v, st.m).map(g => [g.n, g.l.flatMap(y => y[1]).filter(x => tag(x)[0] !== 'off').length]); st.g = cnt('i'); st.r = cnt('r')[0][1]; st.f = b.fix.length;
    const F = b.fix.filter(r => ok([r.id, r.a, r.b, r.why, r.on || '']));
    el.querySelector('.ls').innerHTML = (d ? groups(d, st.k, st.v, st.m).map((g, i) => gp(g, i, f)).join('')
      : F.length ? [['소액수의에만 쓰는 규칙', F.filter(r => /^소액수의/.test(r.on)), '법령과 예규의 이름, 입찰참가자격 제한, 낙찰하한율처럼 정해진 말은 그대로 둡니다.'], ['적격심사에만 쓰는 규칙', F.filter(r => /^적격심사/.test(r.on))], ['두 공고에 모두 쓰는 규칙', F.filter(r => !r.on)]].filter(x => x[1].length).map(([hn, F, nt]) => `<section class="gp"><h3>${hn}<small>${F.length}개</small></h3>${nt ? `<p class="note" style="margin:10px 4px 4px">${nt}</p>` : ''}${F.map(r => `<div class="fx"${r.k === id ? ' id="rl-hit"' : ''}><b>${E(r.id)}</b><span class="o">${E(r.a)}</span><span class="n">${E(r.b)}</span><span class="w">${o.law(r.why)}${r.on ? `<small>${E(r.on)}에만 적용</small>` : ''}</span></div>`).join('')}</section>`).join('') : '') || `<p class="note">“${E(st.q)}”에 맞는 내용이 없습니다. 낱말을 줄여 보세요.</p>`; if (o.on) o.on();
  };
  const seg = (c, n, a, l) => `<span class="seg ${c}" role="group" aria-label="${l}">${a.map(x => `<button type="button" data-${n}="${x[0]}">${x[1]}</button>`).join('')}</span>`;
  el.innerHTML = `<div class="rl"><h2 class="vh">작성규칙</h2><p class="ld"></p><div class="ctl">${seg('kw', 'w', [['i', MENU.ic('check') + '필수 항목'], ['r', MENU.ic('star') + '권장 항목'], ['f', MENU.ic('pen') + '교정 규칙']], '보기')}${seg('kd', 'rk', [['적', MENU.ic('gavel') + '적격심사 입찰'], ['수', MENU.ic('won') + '소액수의 견적']], '공고 종류')}<input type="search" id="rlq" aria-label="항목과 규칙 찾기" placeholder="낱말로 찾기 (예: 하도급)" value="${E(st.q)}"></div><div class="ls" aria-live="polite"></div><p class="note">${base} 기준입니다. 프로그램이 넣는 문장은 법령과 예규를 바탕으로 쓴 문안이며, 행정안전부의 표준 문안이 아닙니다.</p></div>`;
  el.querySelector('#rlq').addEventListener('input', e => { st.q = e.target.value; id = ''; draw(); });
  el.querySelector('.ctl').addEventListener('click', e => { const x = e.target.closest('button'); if (!x) return; id = ''; if (x.dataset.w) st.v = x.dataset.w; else st.k = x.dataset.rk; draw(); });
  view.set = (v, m) => { id = ''; st.v = v; if (m) { st.m = m; try { localStorage.setItem(KEY, m); } catch (e) { } } draw(); };
  draw(); const h = el.querySelector('#rl-hit'); if (h) { h.classList.add('hit'); h.scrollIntoView({ block: 'center' }); }
}
view.state = () => ({ v: st.v, m: st.m, g: st.g || [], r: st.r, f: st.f }); view.find = find; view.items = items; window.RULEVIEW = view;
})();
