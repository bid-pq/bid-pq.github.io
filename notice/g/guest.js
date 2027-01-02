/* 로그인하지 않은 사람에게 보이는 화면. 프로그램(app.js)과 잠근 자료를 읽지 않고, 이 화면만의 자료(gd.js)와 법령정보 자료(laws.js, topics.js, text/)만 쓴다.
   gd.js(mk.py가 만듦): rv 작성규칙 항목과 문장, ex 가상 기관의 예제 공고문, st 공고 통계(전국과 시·도까지의 건수, 전국 오류 합계), map 시·도 지도, qg 퀵 가이드 */
(function () {
'use strict';
window.BIDSRV = window.BIDSRV || {}; /* 맨 아래 줄의 처리방침을 서버판 글로 */
const $ = s => document.querySelector(s), E = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const HOME = location.pathname + location.search, D = window.GD, svg = p => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${p}"/></svg>`, LK = svg('M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 017 0v3M12 14.5v2'), RT = svg('M5 12h14M13 6l6 6-6 6'), PL = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5l12 7.5-12 7.5z" fill="currentColor"/></svg>', XX = svg('M5 5l14 14M19 5L5 19');
const won = n => Math.round(n).toLocaleString('ko-KR'), pc = (a, b, d = 1) => b ? (100 * a / b).toFixed(d) + '%' : '–', cash = v => v >= 1e8 ? `${won(Math.floor(v / 1e8))}조 ${won(v % 1e8 / 1e4)}억원` : v >= 1e4 ? `${v >= 1e6 ? won(v / 1e4) : (v / 1e4).toFixed(1)}억원` : `${won(v)}만원`;
const NM = { home: '프로그램 소개', ex: '예제 공고문', rule: '작성규칙', law: '법령정보', stat: '공고 통계', help: '도움말' }, TOT = D.st.c.reduce((a, c) => a + c[4], 0), NT = TOPICS.reduce((a, g) => a + g[1].length, 0);
const st = { m: '', ex: D.exo[0], err: !!D.st.e }, F = { sd: null, kd: null, bd: null, m0: 0, m1: 11, mp: 'n' };
let tm; const toast = t => { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(tm); tm = setTimeout(() => e.classList.remove('on'), 3200); };
const dialog = (h, c) => { const d = $('#dlg'); d.className = c || ''; d.innerHTML = h; if (!d.open) d.showModal(); };

/* ── 프로그램 소개 ── */
const OPEN = [['help', 'tour', 'play', '프로그램 둘러보기', '화면과 음성으로 2분 30초 동안 소개합니다.'], ['ex', '', 'doc', '예제 공고문', `가상의 공사로 만든 공고문 ${D.exo.length}개를 처음부터 끝까지 읽어 봅니다.`], ['rule', '', 'mrule', '작성규칙', '공고문에 꼭 넣을 항목과 근거, 실제로 들어가는 문장을 봅니다.'], ['law', '', 'mlaw', '법령정보', `공고기간, 지역제한 같은 주제 ${NT}개의 답과 조문 원문을 봅니다.`], ['stat', '', 'mstat', '공고 통계', `2026년 나라장터 시설공사 공고 ${won(TOT)}건을 시도, 금액, 달마다 봅니다.`], ['help', 'qg', 'way', '도움말', '공고문을 쓰는 차례와 자주 묻는 질문, PDF 설명서가 있습니다.']];
const SHUT = [['공고문 작성', '공사 정보를 넣으면 공고문이 나옵니다. 고칠 문장은 눌러서 바로 고칩니다.'], ['공고 전 점검', '빈칸과 맞지 않는 값을 찾아 줍니다. 점검 결과를 한 장으로 받습니다.'], ['한글 파일 받기', '결재 문서에 그대로 붙일 수 있는 한글 파일로 받습니다.'], ['틀 만들기', '우리 기관이 쓰던 문장과 서식을 공고문에 그대로 씁니다.'], ['일괄작성', '엑셀에 한 줄씩 적은 공사 여러 건을 한꺼번에 만듭니다.'], ['이전 공고문', '2026년에 올라온 공고문 9만여 건을 찾아 읽습니다.'], ['우리 기관 통계', '우리 기관의 공고를 다른 곳 평균과 비교합니다.'], ['게시판', '사용 방법을 묻고 오류를 신고합니다.']];
const STEP = [['계정신청', '이메일과 이름, 소속 기관, 부서를 적습니다.'], ['소속 확인', '관리자가 소속 기관을 확인합니다.'], ['로그인', '메일로 받은 임시 비밀번호로 로그인하고 새 비밀번호를 정합니다.']];
const home = () => `<div class="gh"><section class="g1"><div class="tx"><h2>공사 정보를 넣으면 <br>시설공사 공고문을 만들어 드립니다</h2><p>지방계약법과 행정안전부 예규에 맞춰 적격심사 입찰 공고문과 소액수의 견적 공고문을 만듭니다. 시설공사를 발주하는 기관의 직원이 씁니다.</p><div class="bt"><button type="button" class="btn p" data-g="join">계정신청</button><button type="button" class="btn" data-g="login">로그인</button></div></div><button type="button" class="pv" data-g="tour" aria-label="프로그램 둘러보기, 2분 30초"><img src="shots/doc.jpg" width="1440" height="810" alt="공고문 편집 화면"><span><i>${PL}</i><b>둘러보기 2분 30초</b></span></button></section>
<section class="g2x"><h3>로그인하지 않아도 볼 수 있습니다</h3><div class="op">${OPEN.map(x => `<button type="button" data-g="go" data-v="${x[0]}|${x[1]}">${MENU.ic(x[2])}<span><b>${x[3]}</b><small>${x[4]}</small></span>${RT}</button>`).join('')}</div></section>
<section class="g3x"><h3>${LK}로그인하면 쓸 수 있습니다</h3><dl>${SHUT.map(x => `<div><dt>${x[0]}</dt><dd>${x[1]}</dd></div>`).join('')}</dl></section>
<section class="g4x"><h3>계정은 이렇게 만듭니다</h3><ol>${STEP.map((x, i) => `<li><i>${i + 1}</i><div><b>${x[0]}</b><p>${x[1]}</p></div></li>`).join('')}</ol><div class="edn"><p>발주기관(지방자치단체, 국가기관, 공공기관, 교육기관) 계정만 신청할 수 있습니다. 적격심사 프로그램의 발주기관 계정이 있으면 그 아이디로 바로 로그인하세요.</p><button type="button" class="btn p" data-g="join">계정신청</button></div></section></div>`;

/* ── 예제 공고문 ── */
const KN = { 적: '적격심사 입찰', 수: '소액수의 견적' };
function exPage() {
  const x = D.ex[st.ex]; MENU.render({ id: 'ex', t: NM.ex, cur: st.ex, k: D.exo.map((k, i) => ({ id: k, no: i + 1, n: D.ex[k].nm, d: KN[D.ex[k].k], at: `data-g="ex" data-v="${k}"` })) });
  $('#bar').innerHTML = `<div class="nm"><b>${E(x.t)}</b><span>${E(x.nm)}, ${KN[x.k]}</span></div>`; $('#main').innerHTML = x.h; $('#side').innerHTML = x.s;
}

/* ── 작성규칙 ── */
const lawT = t => { const v = LAW2.ref(t); return v ? `<button type="button" class="lk" data-act="law" data-v="${E(v)}" title="법령정보에서 보기">${E(t)}</button>` : E(t); }, cn = t => `<i class="n">${t}</i>`;
function ruleNav() {
  const r = RULEVIEW.state(), at = v => `data-act="rlv" data-v="${v}"`; MENU.render({ id: 'rule', t: '작성규칙', cur: r.v, fol: r.v === 'i', k: [{ id: 'i', n: '필수 항목', ic: 'check', d: '꼭 넣을 내용', at: at('i'), r: r.g.length ? cn(r.g.reduce((a, x) => a + x[1], 0) + '개') : '',
    tp: r.v === 'i' ? `<div class="seg tp" role="group" aria-label="필수 항목 나누는 방법">${[['c', 'cond', '항상·조건부'], ['t', 'grid', '주제별']].map(x => `<button type="button" ${at('i||' + x[0])} aria-pressed="${r.m === x[0]}">${MENU.ic(x[1])}${x[2]}</button>`).join('')}</div>` : '',
    k: r.g.map(([n, c], i) => ({ id: 'i>' + i, n, j: 'gp' + i, at: at('i|gp' + i), r: cn(c) })) }, { id: 'r', n: '권장 항목', ic: 'star', d: '넣으면 좋은 내용', at: at('r'), r: r.r ? cn(r.r + '개') : '' }, { id: 'f', n: '교정 규칙', ic: 'pen', d: '옛 표현을 고침', at: at('f'), r: r.f ? cn(r.f + '개') : '' }] });
}
const rulePage = () => { RULEVIEW($('#main'), '', { law: lawT, kind: '적', nm: '', s: k => ({ kind: k }), on: ruleNav }); ruleNav(); };

/* ── 공고 통계 ── 시·도보다 작은 곳과 기관은 자료에 없다. 오류는 전국 합계만 있다 */
const SD = D.st.sd, BN = ['3천만원 미만', '3천만 ~ 1억원', '1억 ~ 2억원', '2억 ~ 5억원', '5억 ~ 10억원', '10억 ~ 30억원', '30억 ~ 50억원', '50억 ~ 100억원', '100억원 이상'], MN = [...Array(12)].map((x, i) => i + 1 + '월');
const LP = { 인천: [96, 176], 부산: [374, 392], 울산: [384, 344], 세종: [176, 227], 대전: [189, 262], 충남: [130, 250], 경기: [184, 160], 대구: [302, 284], 서울: [150, 120], 제주: [112, 581] };
const RS = [['지역제한 입찰에 180일 기준 없음', 1], ['소액수의에 180일 기준 적용', 1], ['면허와 근거 법률이 다름', 1], ['낙찰하한율이 맞지 않음', 1], ['긴급입찰 공고기간 5일 미만', 1], ['추정가격이 나라장터와 다름', 1], ['지역제한 금액을 넘음', 1], ['종합공사에서 전문업체 제한', 2], ['전문공사에서 종합업체 제한', 2], ['공고기간이 짧은데 긴급 표시 없음', 0], ['난이도계수 적용 확인', 0], ['하한율 계산에 A값 뺀다는 말 없음', 0]], KT = { 1: '오류로 보임', 2: '제한 사유 안 보임', 0: '확인 필요' }, KO = [1, 2, 0];
const tt = (...a) => ` data-tt="${E(a.join('|'))}"`, W = v => Math.max(0, v).toFixed(1) + '%';
/* d: 세지 않을 조건(그 조건의 그림을 그릴 때). 돌려주는 값은 [건수, 금액(만원)]을 key마다 */
function sum(key, d) { const o = {}; for (const c of D.st.c) { if (d !== 'sd' && F.sd != null && c[0] !== F.sd || d !== 'kd' && F.kd != null && c[1] !== F.kd || d !== 'bd' && F.bd != null && c[2] !== F.bd || d !== 'mo' && (c[3] < F.m0 || c[3] > F.m1)) continue; const k = key(c), x = o[k] = o[k] || [0, 0]; x[0] += c[4]; x[1] += c[5]; } return o; }
const get = (o, k) => o[k] || [0, 0];
function flt() {
  const s = (k, l, L, all) => `<label class="${F[k] != null ? 'on' : ''}"><span>${l}</span><select data-gf="${k}"><option value="">${all}</option>${L.map((n, i) => `<option value="${i}"${F[k] === i ? ' selected' : ''}>${n}</option>`).join('')}</select></label>`, m = (k, l) => `<select data-gf="${k}" aria-label="${l}">${MN.map((n, i) => `<option value="${i}"${F[k] === i ? ' selected' : ''}>${n}</option>`).join('')}</select>`, any = F.sd != null || F.kd != null || F.bd != null || F.m0 || F.m1 < 11;
  return `<div class="flt" role="group" aria-label="조건">${s('sd', '시도', SD, '전국')}${s('kd', '공고 종류', D.st.kd, '모두')}${s('bd', '추정가격', BN, '모든 금액')}<label class="${F.m0 || F.m1 < 11 ? 'on' : ''}"><span>기간</span><span class="rg">${m('m0', '시작 달')}~${m('m1', '끝 달')}</span></label>${any ? '<button type="button" class="btn" data-g="clr">조건 지우기</button>' : ''}</div>`;
}
function months() {
  const o = sum(c => c[3] + '_' + c[1], 'mo'), L = MN.map((n, i) => ({ i, n, a: get(o, i + '_0')[0], b: get(o, i + '_1')[0], p: get(o, i + '_0')[1] + get(o, i + '_1')[1] })), mx = Math.max(...L.map(x => x.a + x.b), 1), sp = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1e3, 2e3, 5e3, 1e4].find(s => mx / s <= 4) || 2e4, off = i => i < F.m0 || i > F.m1;
  return `<section class="bx" id="gs-n"><h2>월별 공고</h2><div class="mc"><div class="lg"><span><i class="c0"></i>소액수의</span><span><i class="c1"></i>적격심사</span></div><div class="mp"><div class="gr">${[...Array(Math.floor(mx / sp) + 1)].map((x, i) => `<span style="bottom:${W(100 * i * sp / mx)}">${won(i * sp)}</span>`).join('')}</div>${L.map(x => `<div class="mb${off(x.i) ? ' off' : ''}" role="img"${tt(x.n, `공고 ${won(x.a + x.b)}건`, `소액수의 ${won(x.a)}건, 적격심사 ${won(x.b)}건`, `추정가격 ${cash(x.p)}`)} aria-label="${x.n} 공고 ${won(x.a + x.b)}건"><i class="c1" style="height:${W(100 * x.b / mx)}"></i><i class="c0" style="height:${W(100 * x.a / mx)}"></i></div>`).join('')}</div><div class="ml">${L.map(x => `<span class="${off(x.i) ? 'off' : ''}">${x.n}</span>`).join('')}</div></div></section>`;
}
function bands() {
  const o = sum(c => c[2], 'bd'), mx = Math.max(...BN.map((n, i) => get(o, i)[0]), 1);
  return `<section class="bx"><h2>추정가격별 공고</h2><table class="blt gbl"><thead><tr><th scope="col">추정가격</th><th scope="col" colspan="2">공고</th><th scope="col" class="ra">금액 합계</th></tr></thead><tbody>${BN.map((n, i) => { const x = get(o, i); return `<tr class="${F.bd === i ? 'on' : F.bd != null ? 'dim' : ''}" data-g="f" data-v="bd|${i}"${tt(n, `공고 ${won(x[0])}건`, `추정가격 ${cash(x[1])}`)}><th scope="row"><button type="button" aria-pressed="${F.bd === i}">${n}</button></th><td class="b"><i style="width:${W(100 * x[0] / mx)}"></i></td><td class="v">${won(x[0])}</td><td class="v p">${cash(x[1])}</td></tr>`; }).join('')}</tbody></table></section>`;
}
function gmap() {
  const g = D.map, o = sum(c => c[0], 'sd'), k = F.mp === 'p' ? 1 : 0, mx = Math.max(...SD.map((n, i) => get(o, i)[k]), 1), ink = [32, 36, 42], mix = v => `rgb(${ink.map(c => Math.round(255 + (c - 255) * (.07 + .78 * v)))})`, val = x => k ? (x[1] >= 1e8 ? (x[1] / 1e8).toFixed(1) + '조' : won(x[1] / 1e4) + '억') : won(x[0]);
  const L = SD.map((n, i) => ({ n, i, x: get(o, i) })), cl = i => i === F.sd ? ' on' : F.sd != null ? ' dim' : '';
  return `<section class="bx" id="gs-m"><div class="hh"><h2>시도별</h2><span class="seg" role="group" aria-label="지도에 보일 값">${[['n', '공고 건수'], ['p', '추정가격']].map(x => `<button type="button" data-g="mp" data-v="${x[0]}" aria-pressed="${F.mp === x[0]}">${x[1]}</button>`).join('')}</span></div><div class="gmap nat" style="--r:${(g.w / g.h).toFixed(4)};--h:620px"><svg viewBox="0 0 ${g.w} ${g.h}" role="group" aria-label="시도 지도">${[...L].sort((a, b) => (a.i === F.sd) - (b.i === F.sd)).map(y => `<path d="${g.p[y.n][0]}" fill="${y.x[0] ? mix(y.x[k] / mx) : '#f6f6f5'}" class="a${cl(y.i)}" data-zs data-g="f" data-v="sd|${y.i}"${tt(y.n, `공고 ${won(y.x[0])}건`, `추정가격 ${cash(y.x[1])}`)}/>`).join('')}${g.b.map(b => `<rect x="${b[0]}" y="${b[1]}" width="${b[2]}" height="${b[3]}" class="ib"/>`).join('')}${g.k.map(q => `<circle cx="${q[0]}" cy="${q[1]}" r="1.5" class="dk"/>`).join('')}</svg>${L.map(y => { const q = LP[y.n] || [g.p[y.n][1], g.p[y.n][2]], w = y.x[k] / mx > .62 && g.p[y.n][3] > 11 && !['인천', '부산', '울산'].includes(y.n); return `<span class="gnm${w ? ' w' : ''}${y.n === '서울' ? ' gse' : ''}${cl(y.i)}" style="left:${(100 * q[0] / g.w).toFixed(2)}%;top:${(100 * q[1] / g.h).toFixed(2)}%">${y.n}<b>${val(y.x)}</b></span>`; }).join('')}${g.b.map(b => `<span class="gnm il" style="left:${(100 * (b[0] + b[2] / 2) / g.w).toFixed(2)}%;top:${(100 * (b[1] + b[3]) / g.h).toFixed(2)}%">${b[0] < g.w / 2 ? '백령·대청' : '울릉·독도'}</span>`).join('')}</div><p class="gkey"><span>${k ? '추정가격' : '공고 건수'} 적음<i class="rp"></i>많음</span></p><p class="nt1">지역을 누르면 그 시·도만 봅니다. 시군구와 기관별 통계는 <button type="button" class="ln" data-g="lock" data-v="loc">로그인하면 나옵니다</button>.</p></section>`;
}
/* 오류 점검 결과. 어떤 조건을 골라도 전국 한 해 합계만 나온다 */
function errs() {
  const e = D.st.e, kv = { 1: e.t[0], 2: e.t[1], 0: e.t[2] }, r = RS.map((x, i) => [x[0], x[1], e.t[3 + i]]), grp = k => { const L = r.filter(x => x[1] === k).sort((a, b) => b[2] - a[2]), mx = L[0][2]; return `<div class="wg"><h3 class="k${k}"><i></i>${KT[k]}<b>${won(kv[k])}건</b><span>${pc(kv[k], e.ck)}</span></h3>${L.map(x => `<div class="wyr"${tt(x[0], won(x[2]) + '건')}><span class="nm">${x[0]}</span><span class="br"><i class="k${k}" style="width:${Math.max(.8, 100 * x[2] / mx).toFixed(1)}%"></i></span><b>${won(x[2])}</b></div>`).join('')}</div>`; };
  const ser = KO.map((k, j) => ({ k, v: e.mo.map(m => 100 * m[j] / m[3]), n: e.mo.map(m => m[j]) })), hi = Math.max(...ser.flatMap(s => s.v)), sp = [.5, 1, 2, 5, 10, 20].find(s => hi / s <= 4.5), mx = Math.ceil(hi / sp - 1e-9) * sp, X = i => (i + .5) / 12 * 100, Y = y => 100 - 100 * y / mx;
  const en = ser.map(s => ({ k: s.k, y: Y(s.v[11]) })).sort((a, b) => a.y - b.y); en.forEach((x, i) => { if (i) x.y = Math.max(x.y, en[i - 1].y + 15); }); for (let i = en.length - 1; i >= 0; i--) en[i].y = Math.min(en[i].y, i === en.length - 1 ? 100 : en[i + 1].y - 15);
  const cut = X(9) + 100 / 12 * (24 / 31 - .5);
  return `<div id="gs-e" class="ger"><div class="gen"><h2>전국 자동 점검 결과</h2><p><b>참고로만 보세요.</b> 프로그램이 공고문 ${won(e.ck)}건을 자동으로 읽어 찾은 결과라 실제와 다를 수 있습니다. 위에서 조건을 골라도 이 부분은 전국의 한 해 합계만 나옵니다.</p></div><div class="g2 q"><section class="bx wb"><h2>걸린 사유</h2><div class="wss">${KO.map(k => `<i class="k${k}" style="flex:${kv[k]}"${tt(KT[k], won(kv[k]) + '건')}></i>`).join('')}</div>${KO.map(grp).join('')}<p class="nt1">막대 길이는 같은 색끼리 비교합니다. 한 공고가 사유 여러 개에 걸리기도 해서 더한 값은 전체보다 클 수 있습니다.</p></section>
<section class="bx wtd"><h2>월별 추이<small>점검한 공고 가운데 비율</small></h2><div class="wtr"><div class="wpl"><div class="yy">${[...Array(Math.round(mx / sp) + 1)].map((x, i) => `<span style="bottom:${(100 * i * sp / mx).toFixed(2)}%">${+(i * sp).toFixed(1)}%</span>`).join('')}</div><em class="cut" style="left:${cut.toFixed(2)}%"><span>10월 25일 180일 기준 시행</span></em><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${[...ser].reverse().map(s => `<path d="${s.v.map((y, i) => `${i ? 'L' : 'M'}${X(i).toFixed(2)} ${Y(y).toFixed(2)}`).join('')}" class="k${s.k}${s.k === 1 ? ' b' : ''}"/>`).join('')}</svg>${ser.map(s => s.v.map((y, i) => `<i class="pt1 k${s.k}${s.k === 1 ? ' b' : ''}" style="left:${X(i).toFixed(2)}%;top:${Y(y).toFixed(2)}%"></i>`).join('')).join('')}<div class="whit">${MN.map((m, i) => `<button type="button" class=""${tt(m, ...ser.map(s => `${KT[s.k]} ${won(s.n[i])}건, ${s.v[i].toFixed(1)}%`))} aria-label="${m}, ${ser.map(s => `${KT[s.k]} ${s.v[i].toFixed(1)}%`).join(', ')}"></button>`).join('')}</div></div><div class="en">${en.map(x => `<span style="top:${x.y.toFixed(1)}%" class="k${x.k}${x.k === 1 ? ' b' : ''}">${KT[x.k]}</span>`).join('')}</div><div class="xx">${MN.map(m => `<span>${m}</span>`).join('')}</div></div></section></div></div>`;
}
const MORE = { me: ['우리 기관', '우리 기관의 공고와 점검 결과를 다른 곳 평균과 비교합니다.'], loc: ['지역·기관별 통계', '시군구와 기관마다 공고 건수와 금액을 봅니다.'], x: ['직접 조회', '줄과 열을 골라 표를 만들고 엑셀로 받습니다.'], new: ['새 공고문 쓰기', '예제의 값으로 정보 입력이 채워진 새 공고문을 씁니다.'] };
function statPage() {
  const t = sum(() => 0), a = get(t, 0), kd = sum(c => c[1], F.kd == null ? '' : 'kd'), k = i => F.kd == null || F.kd === i ? get(kd, i) : [0, 0], r = (x, n = 0) => `<i class="lkd">${LK}<span class="vh">로그인 필요</span></i>`;
  MENU.render({ id: 'stat', t: NM.stat, cur: 'n', fol: 1, k: [{ id: 'n', n: '공고 현황', d: '건수, 금액, 시·도', ic: 'st1', j: 'gs-f', at: 'data-g="jump" data-v="gs-f"' }, ...(st.err ? [{ id: 'e', n: '자동 점검 결과', d: '전국 합계만', ic: 'warn', j: 'gs-e', at: 'data-g="jump" data-v="gs-e"' }] : []), ...[['loc', '지역·기관별', '시군구, 부서', 'st2'], ['me', '우리 기관', '다른 곳 평균과 비교', 'town'], ['x', '직접 조회', '줄과 열을 골라 표로', 'grid']].map(([v, n, d, ic]) => ({ id: 'l' + v, n, d, ic, at: `data-g="lock" data-v="${v}" data-lk="1"`, r: r() }))] });
  $('#main').innerHTML = `<div class="sta" id="gs-f">${flt()}<dl class="kp4"><div><dt>공고</dt><dd>${won(a[0])}<small>건</small></dd></div><div><dt>추정가격 합계</dt><dd>${cash(a[1])}</dd><dd class="s">한 건 평균 ${a[0] ? cash(a[1] / a[0]) : '–'}</dd></div><div><dt>소액수의</dt><dd>${won(k(0)[0])}<small>건</small></dd><dd class="s">${pc(k(0)[0], a[0], 0)}, ${cash(k(0)[1])}</dd></div><div><dt>적격심사</dt><dd>${won(k(1)[0])}<small>건</small></dd><dd class="s">${pc(k(1)[0], a[0], 0)}, ${cash(k(1)[1])}</dd></div></dl><div class="gA"><div>${months()}${bands()}</div>${gmap()}</div>${st.err ? errs() : ''}<p class="gsrc">나라장터에 2026년 1월 1일부터 12월 31일까지 올라온 지방계약법 시설공사 공고를 모아 센 것입니다. 기관이 나라장터에 적은 값을 그대로 써서 실제와 조금 다를 수 있습니다. 지도는 통계청 SGIS 행정구역 경계(공공누리 제1유형)를 가공한 vuski/admdongkor 자료(CC BY 4.0)를 줄여 그렸습니다.</p></div>`;
}

/* ── 도움말의 그림 화면 ── */
function part(c, e) {
  if (c !== 'tour') TOUR.stop(); if (!e) return; if (c === 'tour') return TOUR.page(e);
  if (c === 'qg') e.innerHTML = `<ol class="gq1">${D.qg.map((x, i) => `<li><i>${i + 1}</i><div><h2>${x.n}</h2><p>${x.d}</p><ul>${x.l.map(y => `<li>${y}</li>`).join('')}</ul><details><summary>막힐 때</summary>${x.q.map(q => `<p><b>${E(q[0])}</b><br>${q[1]}</p>`).join('')}</details></div></li>`).join('')}</ol><p class="gqe"><button type="button" class="btn p" data-g="join">계정신청</button><button type="button" class="btn" data-g="go" data-v="ex|">예제 공고문 보기</button></p>`;
  if (c === 'pdf') e.innerHTML = `<div class="gpd"><img src="shots/home.jpg" width="1440" height="810" alt="설명서에 실린 공고 목록 화면"><div><b>시설공사 공고문 작성 프로그램 사용법</b><p>A4 27쪽, 2026년 12월 31일 자료 기준</p><a class="btn p" href="guide.pdf" download="시설공사 공고문 작성 프로그램 사용법.pdf">PDF 받기</a></div></div>`;
}
Object.assign(REFS, { toast, part, mode: (m, v) => { go(m); if (v) LAW2.go(v); } });

/* ── 로그인과 계정신청 ── 이 화면은 비밀번호를 받지 않는다. 표시를 남기고 다시 열면 index.html이 boot.js를 불러 서버의 로그인 화면이 나온다 */
const gate = k => { TOUR.stop(); try { sessionStorage.removeItem('nt.g'); sessionStorage.setItem('nt.in', k); } catch (e) { } history.replaceState(null, '', HOME); location.reload(); };
const lock = v => { const [n, d] = MORE[v]; dialog(`<h2 id="lkT">${LK}로그인하면 쓸 수 있습니다</h2><p><b>${n}</b><br>${d}</p><div class="r"><button type="button" class="btn" data-g="x">닫기</button><button type="button" class="btn" data-g="join">계정신청</button><button type="button" class="btn p" data-g="login">로그인</button></div>`, 'lkg'); $('#dlg').setAttribute('aria-labelledby', 'lkT'); };

/* ── 화면 바꾸기 ── 주소 끝의 #이름으로도 열려 뒤로 가기가 된다 */
function go(m, v, keep) {
  if (!NM[m]) m = 'home'; const same = st.m === m; if (!same && !keep) try { history.pushState({ m }, '', HOME + '#' + m); } catch (e) { } st.m = m; document.documentElement.dataset.mode = m; $('#cssS').media = m === 'stat' ? 'all' : 'not all'; $('.wrap').classList.toggle('two', m === 'law' || m === 'help'); if (!same) { REFS.off(); $('#side').innerHTML = ''; $('#main').innerHTML = ''; $('#toc').innerHTML = ''; }
  document.querySelectorAll('.sw .mn').forEach(b => { if (b.dataset.v === m) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
  if (!same || v) scrollTo(0, 0);
  $('#bar').innerHTML = `<div class="nm"><b>${NM[m]}</b>${m === 'stat' ? `<span>2026년 나라장터 시설공사 공고 ${won(TOT)}건, 12월 31일까지</span>` : ''}</div>`;
  if (m === 'home') $('#main').innerHTML = home(); else if (m === 'ex') exPage(); else if (m === 'rule') rulePage(); else if (m === 'stat') statPage(); else REFS.open(m, v || (m === 'law' ? 'home' : 'tour'));
}
const A = {
  go(v) { const [m, x] = v.split('|'); if (m === st.m && m === 'ex') return scrollTo(0, 0); go(m, x); }, tour() { go('help', 'tour'); setTimeout(() => $('#hc .tvb')?.click(), 60); }, login: () => gate('login'), join: () => gate('join'), x: () => $('#dlg').close(), lock,
  ex(v) { st.ex = v; exPage(); scrollTo(0, 0); },
  f(v) { const [k, i] = v.split('|'); F[k] = F[k] === +i ? null : +i; statPage(); }, mp(v) { F.mp = v; statPage(); }, clr() { Object.assign(F, { sd: null, kd: null, bd: null, m0: 0, m1: 11 }); statPage(); }, jump(v) { if (v === 'gs-f') return scrollTo(0, 0); document.getElementById(v)?.scrollIntoView({ block: 'start' }); }
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-g]'); if (b) { tip(); return A[b.dataset.g]?.(b.dataset.v || ''); } const a = e.target.closest('[data-act]'); if (!a) return; const k = a.dataset.act, v = a.dataset.v || '';
  if (k === 'law') { go('law', v); } else if (k === 'rlv') { const [w, id, m] = v.split('|'); RULEVIEW.set(w, m); ruleNav(); if (id) document.getElementById(id)?.scrollIntoView({ block: 'start' }); else scrollTo(0, 0); }
  else if (k === 'xm') { const [q, x] = v.split('|'); if (q === 'new') lock('new'); else if (q === 'to') { const t = $(`.paper [data-lk="${x}"]`); t.scrollIntoView({ block: 'center', behavior: 'smooth' }); t.classList.remove('fl2'); void t.offsetWidth; t.classList.add('fl2'); } else if (q === 'fold') { const c = a.getAttribute('aria-expanded') === 'true'; a.setAttribute('aria-expanded', !c); a.textContent = c ? '펼치기' : '접기'; $('.xlb').hidden = c; } }
  else if (k === 'pvo') dialog(FOOT.pv(), 'pvd1'); else if (k === 'ask') dialog(`<h2 id="lkT">문의하기</h2><p>메일로 물어보세요. 로그인하면 게시판에 질문하거나 오류를 신고할 수 있습니다.<br><a href="mailto:${FOOT.mail}">${FOOT.mail}</a></p><div class="r"><button type="button" class="btn" data-g="x">닫기</button></div>`, 'lkg'); else if (k === 'close') $('#dlg').close();
});
document.addEventListener('change', e => { const k = e.target.dataset?.gf; if (!k) return; const v = e.target.value; F[k] = v === '' ? null : +v; if (F.m0 > F.m1) F[k === 'm0' ? 'm1' : 'm0'] = +v; statPage(); $(`[data-gf=${k}]`)?.focus(); });
addEventListener('popstate', () => { go(location.hash.slice(1) || 'home', '', 1); });
/* 그림 위의 설명 */
const tip = e => { let t = $('#gtt'); const x = e && e.target.closest?.('[data-tt]'); if (!x) { if (t) t.hidden = true; return; } if (!t) { t = document.createElement('div'); t.id = 'gtt'; t.setAttribute('role', 'tooltip'); document.body.append(t); } const a = x.dataset.tt.split('|'), h = `<b>${E(a[0])}</b>${a.slice(1).map(E).join('<br>')}`; if (t.innerHTML !== h) t.innerHTML = h; t.hidden = false; const r = e.type === 'focusin' ? x.getBoundingClientRect() : { left: e.clientX, top: e.clientY, width: 0, height: 0 }, w = t.offsetWidth; t.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + 14)) + 'px'; t.style.top = (r.top + t.offsetHeight + 24 > innerHeight ? r.top - t.offsetHeight - 12 : r.top + 18) + 'px'; };
document.addEventListener('pointermove', tip); document.addEventListener('focusin', tip); document.addEventListener('pointerleave', () => tip());
FOOT.head(); FOOT.draw(LAWS.info.base); go(location.hash.slice(1) || 'home', '', 1); window.GUEST = { go, st, F, sum };
})();
